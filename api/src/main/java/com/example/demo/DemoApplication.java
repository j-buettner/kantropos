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
	
	@PostMapping("/query")
	public ResponseEntity<String> query(@RequestBody String content) {
		String encodedQuery;
    	encodedQuery = URLEncoder.encode(content, StandardCharsets.UTF_8);

    	var fastApiUrl = "http://localhost:8000/query/" + encodedQuery;

		RestTemplate restTemplate = new RestTemplate();
		var response = restTemplate.getForObject(fastApiUrl, String.class);
		
		var responseHeaders = new HttpHeaders();
		responseHeaders.set("Access-Control-Allow-Origin", "*");
		
		return ResponseEntity.ok().headers(responseHeaders).body(response);
	}
}
