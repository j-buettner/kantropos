package com.mpg.kantropos.controller;

import com.mpg.kantropos.controller.dtos.CorporaDTO;
import com.mpg.kantropos.service.RagRedirectService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CorpusController {
  private final RagRedirectService ragRedirectService;

  public CorpusController(RagRedirectService ragRedirectService) {
    this.ragRedirectService = ragRedirectService;
  }

  @GetMapping("/corpora")
  public ResponseEntity<CorporaDTO> getCorpora() {
    return ResponseEntity.ok().body(ragRedirectService.retrieveCorpora());
  }
}
