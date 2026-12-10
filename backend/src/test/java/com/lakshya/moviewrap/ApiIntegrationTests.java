package com.lakshya.moviewrap;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestInstance;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.jayway.jsonpath.JsonPath;

/**
 * End-to-end API checks against a real MongoDB (a throwaway database that is dropped afterwards).
 * Needs MongoDB on localhost:27017, or set MONGODB_TEST_URI.
 */
@SpringBootTest(properties = {
        "spring.mongodb.uri=${MONGODB_TEST_URI:mongodb://localhost:27017/moviewrap_integration_test}",
        "moviewrap.admin.username=admin",
        "moviewrap.admin.password=admin-pass-123",
        "moviewrap.seed.enabled=true"
})
@AutoConfigureMockMvc
@TestInstance(TestInstance.Lifecycle.PER_CLASS)
class ApiIntegrationTests {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private MongoTemplate mongoTemplate;

    @AfterAll
    void dropDatabase() {
        mongoTemplate.getDb().drop();
    }

    @Test
    void publicEndpointsWorkWithoutLogin() throws Exception {
        mvc.perform(get("/health")).andExpect(status().isOk()).andExpect(jsonPath("$.status").value("UP"));
        mvc.perform(get("/")).andExpect(status().isOk());
        mvc.perform(get("/stats")).andExpect(status().isOk());
        mvc.perform(get("/movies/genres")).andExpect(status().isOk());
        mvc.perform(get("/movies/page").param("size", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(5))
                .andExpect(jsonPath("$.totalElements").isNumber());
    }

    @Test
    void invalidTokenDoesNotBreakPublicBrowsing() throws Exception {
        mvc.perform(get("/movies").header("Authorization", "Bearer not-a-real-token"))
                .andExpect(status().isOk());
    }

    @Test
    void protectedEndpointsAnswer401WithJson() throws Exception {
        mvc.perform(get("/reviews/me")).andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").exists());
        mvc.perform(get("/users/me/watchlist")).andExpect(status().isUnauthorized());
    }

    @Test
    void registrationIsValidatedAndUsernamesAreUniqueIgnoringCase() throws Exception {
        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"a\",\"password\":\"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.username").exists());

        register("CaseUser", "password1");
        mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"caseuser\",\"password\":\"password1\"}"))
                .andExpect(status().isConflict());

        mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"CaseUser\",\"password\":\"wrong-pass\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void onlyAdminsCanManageMoviesAndDeletingCascades() throws Exception {
        String userToken = register("plainuser", "password1");
        String movieJson = "{\"title\":\"Test Movie\",\"genre\":\"Drama\",\"description\":\"A test.\",\"releaseYear\":2020}";

        mvc.perform(post("/movies").header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON).content(movieJson))
                .andExpect(status().isForbidden());

        String adminToken = login("admin", "admin-pass-123");
        MvcResult created = mvc.perform(post("/movies").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON).content(movieJson))
                .andExpect(status().isCreated())
                .andReturn();
        String movieId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mvc.perform(post("/reviews").header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movieId\":\"" + movieId + "\",\"rating\":4,\"comment\":\"Pretty good\"}"))
                .andExpect(status().isCreated());
        mvc.perform(post("/users/me/watchlist/" + movieId).header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk());

        mvc.perform(delete("/movies/" + movieId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());

        mvc.perform(get("/reviews/" + movieId)).andExpect(status().isOk()).andExpect(jsonPath("$.length()").value(0));
        mvc.perform(get("/users/me/watchlist").header("Authorization", "Bearer " + userToken))
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void reviewsUpdateRatingsRejectDuplicatesAndSupportHelpfulVotes() throws Exception {
        String alice = register("alice_r", "password1");
        String bob = register("bob_r", "password1");
        MvcResult page = mvc.perform(get("/movies/page").param("size", "1")).andReturn();
        String movieId = JsonPath.read(page.getResponse().getContentAsString(), "$.content[0].id");

        MvcResult created = mvc.perform(post("/reviews").header("Authorization", "Bearer " + alice)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movieId\":\"" + movieId + "\",\"rating\":5,\"comment\":\"Loved it\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reviewerName").value("alice_r"))
                .andReturn();
        String reviewId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

        mvc.perform(post("/reviews").header("Authorization", "Bearer " + alice)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movieId\":\"" + movieId + "\",\"rating\":3,\"comment\":\"Again\"}"))
                .andExpect(status().isConflict());

        mvc.perform(post("/reviews").header("Authorization", "Bearer " + bob)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"movieId\":\"" + movieId + "\",\"comment\":\"No rating\"}"))
                .andExpect(status().isBadRequest());

        mvc.perform(post("/reviews/" + reviewId + "/like").header("Authorization", "Bearer " + alice))
                .andExpect(status().isBadRequest());
        mvc.perform(post("/reviews/" + reviewId + "/like").header("Authorization", "Bearer " + bob))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.likedBy[0]").value("bob_r"));

        mvc.perform(delete("/reviews/" + reviewId).header("Authorization", "Bearer " + bob))
                .andExpect(status().isForbidden());

        MvcResult movie = mvc.perform(get("/movies/" + movieId)).andReturn();
        Integer total = JsonPath.read(movie.getResponse().getContentAsString(), "$.totalReviews");
        assertThat(total).isGreaterThanOrEqualTo(1);
    }

    private String register(String username, String password) throws Exception {
        MvcResult result = mvc.perform(post("/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }

    private String login(String username, String password) throws Exception {
        MvcResult result = mvc.perform(post("/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"" + username + "\",\"password\":\"" + password + "\"}"))
                .andExpect(status().isOk())
                .andReturn();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.token");
    }
}
