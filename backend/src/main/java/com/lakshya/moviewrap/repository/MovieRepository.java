package com.lakshya.moviewrap.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;

import com.lakshya.moviewrap.model.Movie;

public interface MovieRepository extends MongoRepository<Movie, String> {

    List<Movie> findByTitleContainingIgnoreCase(String title);

    List<Movie> findAll(Sort sort);

    List<Movie> findByGenreIgnoreCase(String genre);

    List<Movie> findByGenreIgnoreCaseAndIdNot(String genre, String id, Pageable pageable);
}
