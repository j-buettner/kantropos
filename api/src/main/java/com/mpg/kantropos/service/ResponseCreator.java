package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.ExchangeResponse;
import com.mpg.kantropos.controller.dtos.FollowUpExchangeResponse;
import com.mpg.kantropos.controller.dtos.ReferenceDTO;
import com.mpg.kantropos.controller.dtos.SourceNodeDTO;
import com.mpg.kantropos.model.Dialogue;
import com.mpg.kantropos.model.Exchange;
import com.mpg.kantropos.model.SourceNode;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ResponseCreator {
  private final MetadataService metadataService;

  public ResponseCreator(MetadataService metadataService) {
    this.metadataService = metadataService;
  }

  public ExchangeResponse createExchangeResponse(Dialogue dialogue) {
    var lastExchange = dialogue.getLastExchange();
    return createExchangeResponse(dialogue.getDialogueId(), lastExchange);
  }

  public ExchangeResponse createExchangeResponse(String dialogueId, Exchange exchange) {
    var sourceNodes = exchange.getSourceNodes();
    var referenceDTOs = getReferenceDTOs(sourceNodes);
    return new ExchangeResponse(
        dialogueId, exchange.getId(), exchange.getAnswer(), exchange.getCorpora(), referenceDTOs);
  }

  public FollowUpExchangeResponse createFollowUpExchangeResponse(
      String dialogueId, Exchange exchange) {
    var sourceNodes = exchange.getSourceNodes();
    var referenceDTOs = getReferenceDTOs(sourceNodes);
    return new FollowUpExchangeResponse(
        dialogueId,
        exchange.getId(),
        exchange.getQuestion(),
        exchange.getAnswer(),
        exchange.getCorpora(),
        referenceDTOs);
  }

  public List<ReferenceDTO> getReferenceDTOs(List<SourceNode> sourceNodes) {
    var referenceDTOs = new ArrayList<ReferenceDTO>();
    if (sourceNodes == null || sourceNodes.isEmpty()) {
      return referenceDTOs;
    }

    String currentFilename = null;
    String currentCorpus = null;
    var currentSourceNodes = new ArrayList<SourceNodeDTO>();

    for (var sourceNode : sourceNodes) {
      var filename = sourceNode.getFilename();
      currentCorpus = sourceNode.getCorpus();
      if (!filename.equals(currentFilename)) {
        if (currentFilename != null) {
          referenceDTOs.add(createReferenceDTO(currentFilename, currentCorpus, currentSourceNodes));
        }
        currentFilename = filename;
        currentSourceNodes = new ArrayList<>();
      }
      currentSourceNodes.add(new SourceNodeDTO(sourceNode.getExcerpt(), sourceNode.getScore()));
    }

    referenceDTOs.add(createReferenceDTO(currentFilename, currentCorpus, currentSourceNodes));

    return referenceDTOs;
  }

  private ReferenceDTO createReferenceDTO(
      String filename, String corpus, List<SourceNodeDTO> sourceNodesPerReference) {
    var metadata = metadataService.getMetadata(filename, corpus);
    return new ReferenceDTO(
        corpus,
        metadata.getTitle(),
        metadata.getPublicationYear(),
        metadata.getPaperAbstract(),
        metadata.getAuthors(),
        filename,
        sourceNodesPerReference);
  }
}
