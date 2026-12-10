/*
 * Copies MovieWrap data (movies, reviews, users) from one MongoDB database to another
 * and repairs it for the current version of the app.
 *
 * Why: before v1.1 the backend used the property spring.data.mongodb.uri, which
 * Spring Boot 4 ignores, so everything was silently stored in the "test" database.
 * The backend now uses the "moviewrap" database, which starts empty.
 *
 * Run from the repository root (needs mongosh: https://www.mongodb.com/try/download/shell):
 *
 *   mongosh --nodb scripts/migrate-local-db.js
 *
 * Optional environment variables (PowerShell: $env:NAME = "value"):
 *   SOURCE_URI  database to copy from   (default mongodb://localhost:27017/test)
 *   TARGET_URI  database to copy into   (default mongodb://localhost:27017/moviewrap)
 *               This can be a MongoDB Atlas URI, to upload your local data to production.
 *   REPLACE=1   delete the movies, reviews and users already in the target first.
 *
 * The source database is only read, never changed.
 * Repairs made in the target:
 *   - movie posters that point at unrelated Wikimedia Commons photos, and missing year,
 *     runtime, director, cast or description, are filled in from the built-in seed catalog
 *   - each movie's average rating and review count are recalculated from its reviews
 *   - reviews get createdAt and likedBy; users get a role and an empty watchlist if missing
 *   - watchlist entries pointing at movies that no longer exist are removed
 */
const fs = require('fs');
const path = require('path');

const SOURCE_URI = process.env.SOURCE_URI || 'mongodb://localhost:27017/test';
const TARGET_URI = process.env.TARGET_URI || 'mongodb://localhost:27017/moviewrap';
const REPLACE = process.env.REPLACE === '1';
const COLLECTIONS = ['movies', 'reviews', 'users'];

function fail(message) {
  print(`\n✖ ${message}\n`);
  quit(1);
}

function redact(uri) {
  return uri.replace(/\/\/[^@/]*@/, '//***@');
}

function loadSeed() {
  const candidates = [
    typeof __dirname !== 'undefined' ? path.join(__dirname, '..', 'backend', 'src', 'main', 'resources', 'seed', 'movies.json') : null,
    path.join(process.cwd(), 'backend', 'src', 'main', 'resources', 'seed', 'movies.json'),
  ].filter(Boolean);
  for (const file of candidates) {
    if (fs.existsSync(file)) {
      return JSON.parse(fs.readFileSync(file, 'utf8'));
    }
  }
  print('! Seed catalog not found (run from the repository root); posters and details will not be repaired.');
  return [];
}

function isBlank(value) {
  return value === undefined || value === null || (typeof value === 'string' && value.trim() === '')
    || (Array.isArray(value) && value.length === 0);
}

function isBadPoster(url) {
  return isBlank(url) || /wikipedia\/commons\//i.test(url) || !/^https?:\/\//i.test(url);
}

function idDate(id) {
  return id && typeof id.getTimestamp === 'function' ? id.getTimestamp() : new Date();
}

const source = connect(SOURCE_URI);
const target = connect(TARGET_URI);

print(`Source: ${redact(SOURCE_URI)}  (database "${source.getName()}")`);
print(`Target: ${redact(TARGET_URI)}  (database "${target.getName()}")`);

function hostOf(uri) {
  return uri.replace(/^mongodb(\+srv)?:\/\/([^@/]*@)?/i, '').split('/')[0].toLowerCase();
}

if (hostOf(SOURCE_URI) === hostOf(TARGET_URI) && source.getName() === target.getName()) {
  fail('Source and target are the same database.');
}

const sourceCounts = Object.fromEntries(COLLECTIONS.map((name) => [name, source.getCollection(name).countDocuments()]));
print(`Source has ${sourceCounts.movies} movies, ${sourceCounts.reviews} reviews, ${sourceCounts.users} users.`);
if (sourceCounts.movies === 0) {
  fail('The source database has no movies. Check SOURCE_URI.');
}

const targetCounts = Object.fromEntries(COLLECTIONS.map((name) => [name, target.getCollection(name).countDocuments()]));
const targetHasData = COLLECTIONS.some((name) => targetCounts[name] > 0);
if (targetHasData && !REPLACE) {
  fail(
    `The target already has ${targetCounts.movies} movies, ${targetCounts.reviews} reviews, ${targetCounts.users} users.\n` +
      '  Stop the backend, then run again with REPLACE=1 to overwrite them\n' +
      '  (PowerShell:  $env:REPLACE = "1"; mongosh --nodb scripts/migrate-local-db.js)',
  );
}

if (REPLACE && targetHasData) {
  for (const name of COLLECTIONS) {
    target.getCollection(name).deleteMany({});
  }
  print('Cleared movies, reviews and users in the target.');
}

// ---- Copy, keeping every _id so reviews and watchlists still point at the right movies.
for (const name of COLLECTIONS) {
  const docs = source.getCollection(name).find().toArray();
  if (docs.length > 0) {
    target.getCollection(name).insertMany(docs, { ordered: false });
  }
  print(`Copied ${docs.length} ${name}.`);
}

// ---- Repair movies from the seed catalog.
const seedByTitle = new Map(loadSeed().map((movie) => [movie.title.trim().toLowerCase(), movie]));
let postersFixed = 0;
let detailsFilled = 0;

target.movies.find().forEach((movie) => {
  const seed = seedByTitle.get(String(movie.title || '').trim().toLowerCase());
  const set = {};
  if (seed) {
    if (isBadPoster(movie.posterUrl) && seed.posterUrl) {
      set.posterUrl = seed.posterUrl;
      postersFixed++;
    }
    for (const field of ['releaseYear', 'runtimeMinutes', 'director', 'cast', 'description', 'genre']) {
      if (isBlank(movie[field]) && !isBlank(seed[field])) {
        set[field] = seed[field];
        detailsFilled++;
      }
    }
  } else if (!isBlank(movie.posterUrl) && isBadPoster(movie.posterUrl)) {
    set.posterUrl = null; // the app shows a styled placeholder instead of an unrelated photo
    postersFixed++;
  }
  if (!movie.createdAt) {
    set.createdAt = idDate(movie._id);
  }
  if (Object.keys(set).length > 0) {
    target.movies.updateOne({ _id: movie._id }, { $set: set });
  }
});
print(`Fixed ${postersFixed} posters and filled ${detailsFilled} missing movie details.`);

// ---- Repair reviews.
let reviewsFixed = 0;
target.reviews.find({ $or: [{ createdAt: { $exists: false } }, { likedBy: { $exists: false } }] }).forEach((review) => {
  const set = {};
  if (!review.createdAt) set.createdAt = idDate(review._id);
  if (!review.likedBy) set.likedBy = [];
  target.reviews.updateOne({ _id: review._id }, { $set: set });
  reviewsFixed++;
});
print(`Added missing dates or likes to ${reviewsFixed} reviews.`);

// ---- Recalculate ratings.
const statsByMovie = new Map(
  target.reviews
    .aggregate([{ $group: { _id: '$movieId', avg: { $avg: '$rating' }, count: { $sum: 1 } } }])
    .toArray()
    .map((row) => [String(row._id), row]),
);
target.movies.find({}, { _id: 1 }).forEach((movie) => {
  const stats = statsByMovie.get(movie._id.toString());
  target.movies.updateOne(
    { _id: movie._id },
    {
      $set: {
        averageRating: stats ? Math.round(stats.avg * 100) / 100 : 0,
        totalReviews: stats ? stats.count : 0,
      },
    },
  );
});
print('Recalculated average ratings and review counts.');

// ---- Repair users.
const movieIds = new Set(target.movies.find({}, { _id: 1 }).toArray().map((movie) => movie._id.toString()));
let usersFixed = 0;
target.users.find().forEach((user) => {
  const set = {};
  if (!user.role) set.role = 'USER';
  const watchlist = Array.isArray(user.watchlistMovieIds) ? user.watchlistMovieIds : [];
  const cleaned = watchlist.filter((id) => movieIds.has(String(id)));
  if (!Array.isArray(user.watchlistMovieIds) || cleaned.length !== watchlist.length) {
    set.watchlistMovieIds = cleaned;
  }
  if (Object.keys(set).length > 0) {
    target.users.updateOne({ _id: user._id }, { $set: set });
    usersFixed++;
  }
});
print(`Repaired ${usersFixed} users.`);

const orphans = target.reviews.countDocuments({ movieId: { $nin: [...movieIds] } });
if (orphans > 0) {
  print(`! ${orphans} reviews belong to movies that no longer exist; they are kept but not shown.`);
}

print(`\n✔ Done. Start the backend with MONGODB_URI pointing at "${target.getName()}".`);
