package com.mpg.kantropos.controller;

import com.mpg.kantropos.controller.dtos.MetadataDTO;
import com.mpg.kantropos.exception.MetadataNotFoundException;
import com.mpg.kantropos.service.MetadataService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.RestTemplate;

import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;
import java.util.Set;

@RestController
@CrossOrigin(origins = "*")
public class ChatController {
  private static final String RAG_URL = "http://rag:8000/chat";
  
  private final RestTemplate restTemplate;
  private final MetadataService metadataService;
  
  public ChatController(MetadataService metadataService) {
    this.metadataService = metadataService;
    this.restTemplate = new RestTemplate();
  }
  
  @PostMapping("/chat")
  public ResponseEntity<String> chat(@RequestBody String content) {
    var headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    headers.setAcceptCharset(Collections.singletonList(StandardCharsets.UTF_8));
    var entity = new HttpEntity<>(content, headers);
    
    var response = restTemplate.postForEntity(RAG_URL, entity, String.class);
    return ResponseEntity.ok().body(response.getBody());
  }
  
  @PostMapping("/chat/reset")
  public ResponseEntity<Void> resetChat() {
    var response = restTemplate.postForEntity(RAG_URL + "/reset", null, String.class);
    return ResponseEntity.status(response.getStatusCode()).build();
  }
  
  @GetMapping("/metadata")
  public ResponseEntity<Set<MetadataDTO>> getMetadata(@RequestParam List<String> keys) {
    return ResponseEntity.ok().body(metadataService.getMetadata(keys));
  }
  
  @ExceptionHandler
  public ResponseEntity<String> handleMetadataNotFoundException(MetadataNotFoundException e) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
  }
  
  @ExceptionHandler
  public ResponseEntity<String> handleHttpServerErrorException(HttpServerErrorException e) {
    return ResponseEntity.status(e.getStatusCode()).body(e.getResponseBodyAsString());
  }
  
  @ExceptionHandler
  public ResponseEntity<String> handleGenericException(Exception e) {
    return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(e.getMessage());
  }
}
