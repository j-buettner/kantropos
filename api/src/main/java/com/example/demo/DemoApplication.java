package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@SpringBootApplication
@RestController
public class DemoApplication {
	private static final String FASTAPI_URL = "http://localhost:8000/";

	public static void main(String[] args) {
		SpringApplication.run(DemoApplication.class, args);
	}
	
	@PostMapping("/query")
	public ResponseEntity<String> query(@RequestBody String content) {
		String encodedQuery;
		encodedQuery = URLEncoder.encode(content, StandardCharsets.UTF_8);
		var fastApiUrl = FASTAPI_URL + "query/" + encodedQuery;

		var restTemplate = new RestTemplate();
		var response = restTemplate.getForObject(fastApiUrl, String.class);
		
		var responseHeaders = new HttpHeaders();
		responseHeaders.set("Access-Control-Allow-Origin", "*");
		
		return ResponseEntity.ok().headers(responseHeaders).body(response);
	}
	
	@PostMapping("/reset")
	public ResponseEntity<Void> reset() {
		var fastApiUrl = FASTAPI_URL + "reset";
		var restTemplate = new RestTemplate();
		var response = restTemplate.postForEntity(fastApiUrl, null, String.class);
		
		var responseHeaders = new HttpHeaders();
		responseHeaders.set("Access-Control-Allow-Origin", "*");
		
		if(response.getStatusCode().is2xxSuccessful()) {
			return ResponseEntity.ok().headers(responseHeaders).build();
		} else {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).headers(responseHeaders).build();
		}
	}
}
