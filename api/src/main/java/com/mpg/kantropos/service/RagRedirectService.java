package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.CorporaDTO;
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
  private static final String RAG_URL = "http://rag:8000/";

  private final RestTemplate restTemplate;

  public RagRedirectService() {
    this.restTemplate = new RestTemplate();
  }

  public String retrieveResponse(String question, String corpus, List<ExchangeDTO> context) {
    var requestBody = new RagRequestBody(question, corpus, context);
    var headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    headers.setAcceptCharset(Collections.singletonList(StandardCharsets.UTF_8));
    var entity = new HttpEntity<>(requestBody, headers);
    return restTemplate.postForEntity(RAG_URL + "chat", entity, String.class).getBody();
  }

  public CorporaDTO retrieveCorpora() {
    return restTemplate.getForEntity(RAG_URL + "corpora", CorporaDTO.class).getBody();
  }
}
