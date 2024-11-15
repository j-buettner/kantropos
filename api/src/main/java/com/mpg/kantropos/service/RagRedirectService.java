package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.ExchangeDTO;
import com.mpg.kantropos.controller.dtos.RagRequestBody;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
public class RagRedirectService {
  private static final String RAG_URL = "http://rag:8000/chat";

  private final RestTemplate restTemplate;

  public RagRedirectService() {
    this.restTemplate = new RestTemplate();
  }

  public String retrieveResponse(List<ExchangeDTO> context, String question) {
    var requestBody = new RagRequestBody(context, question);
    var headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    headers.setAcceptCharset(Collections.singletonList(StandardCharsets.UTF_8));
    var entity = new HttpEntity<>(requestBody, headers);
    return restTemplate.postForEntity(RAG_URL, entity, String.class).getBody();
  }
}
