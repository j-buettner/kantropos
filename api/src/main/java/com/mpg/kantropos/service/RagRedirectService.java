package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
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

  public String retrieveResponse(
      String question, String corpus, List<DialogueContext.Exchange> context) {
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

  public List<FollowUpQuestion> getFollowUpQuestions(
      String question, String answer, String contextSummary) {
    var requestBody = new FollowUpRequestBody(question, answer, contextSummary);
    var headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    headers.setAcceptCharset(Collections.singletonList(StandardCharsets.UTF_8));
    var entity = new HttpEntity<>(requestBody, headers);
    return restTemplate
        .exchange(
            RAG_URL + "follow-up",
            HttpMethod.POST,
            entity,
            new ParameterizedTypeReference<List<FollowUpQuestion>>() {})
        .getBody();
  }

  public SynthesizedAnswerResponse synthesizeAnswer(
      String question, String answer, String followUpContext) {
    var requestBody = new SynthesizedAnswerRequestBody(question, answer, followUpContext);
    var headers = new HttpHeaders();
    headers.setContentType(MediaType.APPLICATION_JSON);
    headers.setAccept(List.of(MediaType.APPLICATION_JSON));
    headers.setAcceptCharset(Collections.singletonList(StandardCharsets.UTF_8));
    var entity = new HttpEntity<>(requestBody, headers);
    return restTemplate
        .exchange(
            RAG_URL + "synthesize-final-answer",
            HttpMethod.POST,
            entity,
            SynthesizedAnswerResponse.class)
        .getBody();
  }
}
