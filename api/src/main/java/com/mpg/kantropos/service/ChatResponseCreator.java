package com.mpg.kantropos.service;

import com.mpg.kantropos.controller.dtos.ChatResponse;
import com.mpg.kantropos.controller.dtos.ReferenceDTO;
import com.mpg.kantropos.controller.dtos.SourceNodeDTO;
import com.mpg.kantropos.model.DialogueContext;
import com.mpg.kantropos.model.SourceNode;
import java.util.ArrayList;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ChatResponseCreator {
  private final MetadataService metadataService;

  public ChatResponseCreator(MetadataService metadataService) {
    this.metadataService = metadataService;
  }

  public ChatResponse createChatResponse(DialogueContext dialogueContext) {
    var lastExchange = dialogueContext.getLastExchange();
    var sourceNodes = lastExchange.getSourceNodes();
    var referenceDTOs = getReferenceDTOs(sourceNodes);
    return new ChatResponse(
        dialogueContext.getContextId(),
        lastExchange.getId(),
        lastExchange.getAnswer(),
        referenceDTOs);
  }

  private List<ReferenceDTO> getReferenceDTOs(List<SourceNode> sourceNodes) {
    var referenceDTOs = new ArrayList<ReferenceDTO>();
    if (sourceNodes == null || sourceNodes.isEmpty()) {
      return referenceDTOs;
    }

    String currentFilename = null;
    var currentSourceNodes = new ArrayList<SourceNodeDTO>();

    for (var sourceNode : sourceNodes) {
      var filename = sourceNode.getFilename();
      if (!filename.equals(currentFilename)) {
        if (currentFilename != null) {
          referenceDTOs.add(createReferenceDTO(currentFilename, currentSourceNodes));
        }
        currentFilename = filename;
        currentSourceNodes = new ArrayList<>();
      }
      currentSourceNodes.add(new SourceNodeDTO(sourceNode.getExcerpt(), sourceNode.getScore()));
    }

    referenceDTOs.add(createReferenceDTO(currentFilename, currentSourceNodes));

    return referenceDTOs;
  }

  private ReferenceDTO createReferenceDTO(
      String filename, List<SourceNodeDTO> sourceNodesPerReference) {
    var key = filename.split("\\.")[0];
    var metadata = metadataService.getMetadata(key);
    return new ReferenceDTO(
        metadata.getTitle(),
        metadata.getPublicationYear(),
        metadata.getPaperAbstract(),
        metadata.getAuthors(),
        sourceNodesPerReference);
  }
}
