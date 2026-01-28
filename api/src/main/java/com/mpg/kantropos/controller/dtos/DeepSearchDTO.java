package com.mpg.kantropos.controller.dtos;

import com.mpg.kantropos.model.DeepSearch;
import java.util.List;

public record DeepSearchDTO(List<ExchangeDTO> followUps, String synthesizedAnswer) {
  public DeepSearchDTO(DeepSearch deepSearch) {
    this(
        deepSearch.getFollowUps().stream().map(ExchangeDTO::new).toList(),
        deepSearch.getSynthesizedAnswer());
  }
}
