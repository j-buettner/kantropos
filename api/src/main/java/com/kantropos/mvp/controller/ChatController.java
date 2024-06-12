package com.kantropos.mvp.controller;

import com.kantropos.mvp.model.Metadata;
import com.kantropos.mvp.repository.MetadataRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

@RestController
@CrossOrigin(origins = "*")
public class ChatController {
  private static final String LLM_URL = "http://llm:8000/chat";
  
  private final MetadataRepository metadataRepository;
  private final RestTemplate restTemplate;
  
  public ChatController(MetadataRepository metadataRepository) {
    this.metadataRepository = metadataRepository;
    this.restTemplate = new RestTemplate();
  }
  
  @PostMapping("/chat")
  public ResponseEntity<String> chat(@RequestBody String content) {
    try {
      var response = restTemplate.postForEntity(LLM_URL, content, String.class);
      return ResponseEntity.ok().body(response.getBody());
    } catch (HttpServerErrorException e) {
      return ResponseEntity.status(e.getStatusCode()).body(e.getResponseBodyAsString());
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
    }
  }
  
  @PostMapping("/chat/reset")
  public ResponseEntity<Void> resetChat() {
    try {
      var response = restTemplate.postForEntity(LLM_URL + "/reset", null, String.class);
      if (response.getStatusCode().is2xxSuccessful()) {
        return ResponseEntity.noContent().build();
      } else {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
      }
    } catch (HttpServerErrorException e) {
      return ResponseEntity.status(e.getStatusCode()).build();
    } catch (Exception e) {
      return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
    }
    
  }
  
  @GetMapping("/metadata/{key}")
  public ResponseEntity<Metadata> getMetadata(@PathVariable String key) {
    return metadataRepository.findByKey(key)
        .map(metadata -> ResponseEntity.ok().body(metadata))
        .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND).build());
  }
}
