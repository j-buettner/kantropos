package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@SpringBootApplication
@RestController
public class DemoApplication {

	public static void main(String[] args) {
		SpringApplication.run(DemoApplication.class, args);
	}

	@GetMapping("/hello")
	public String hello(@RequestParam(value = "name", defaultValue = "World") String name) {
		var fastApiUrl = "http://localhost:8000/hello/" + name;
		
		RestTemplate restTemplate = new RestTemplate();
		return restTemplate.getForObject(fastApiUrl, String.class);
	}
	
	@PostMapping("/test")
	public ResponseEntity<String> test(@RequestBody String query) {
		String encodedQuery;
    encodedQuery = URLEncoder.encode(query, StandardCharsets.UTF_8);

    var fastApiUrl = "http://localhost:8000/hello/" + encodedQuery;

		RestTemplate restTemplate = new RestTemplate();
		var response = restTemplate.getForObject(fastApiUrl, String.class);
		
		var responseHeaders = new HttpHeaders();
		responseHeaders.set("Access-Control-Allow-Origin", "*");
		
		return ResponseEntity.ok().headers(responseHeaders).body(response);
//		String fastApiUrl = "http://localhost:8000/test/";
//
//		HttpHeaders headers = new HttpHeaders();
//		headers.setContentType(MediaType.APPLICATION_JSON);
//
//		HttpEntity<String> requestEntity = new HttpEntity<>(query, headers);
//
//		RestTemplate restTemplate = new RestTemplate();
//		var response = restTemplate.postForObject(fastApiUrl, requestEntity, String.class);
//		return ResponseEntity.ok(response);
	}
}
