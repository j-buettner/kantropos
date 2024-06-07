package com.example.demo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

@SpringBootApplication
@RestController
public class DemoApplication {
	private static final String FASTAPI_URL = "http://localhost:8000/";

	public static void main(String[] args) {
		SpringApplication.run(DemoApplication.class, args);
	}
	
	@PostMapping("/query")
	public ResponseEntity<String> query(@RequestBody String content) {
		var fastApiUrl = FASTAPI_URL + "query";

		var restTemplate = new RestTemplate();
		var responseHeaders = new HttpHeaders();
		responseHeaders.set("Access-Control-Allow-Origin", "*");

		try {
			var response = restTemplate.postForEntity(fastApiUrl, content, String.class);
			return ResponseEntity.ok().headers(responseHeaders).body(response.getBody());
		}catch (HttpServerErrorException e){
			return ResponseEntity.status(e.getStatusCode()).headers(responseHeaders).body(e.getResponseBodyAsString());
		}
	}
	
	@PostMapping("/reset")
	public ResponseEntity<Void> reset() {
		var fastApiUrl = FASTAPI_URL + "reset";
		var restTemplate = new RestTemplate();
		var response = restTemplate.postForEntity(fastApiUrl, null, String.class);
		
		var responseHeaders = new HttpHeaders();
		responseHeaders.set("Access-Control-Allow-Origin", "*");
		
		if(response.getStatusCode().is2xxSuccessful()) {
			return ResponseEntity.noContent().headers(responseHeaders).build();
		} else {
			return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).headers(responseHeaders).build();
		}
	}
}
