package com.kantropos.mvp.service;

import com.kantropos.mvp.controller.dtos.MetadataDTO;
import com.kantropos.mvp.exception.MetadataNotFoundException;
import com.kantropos.mvp.model.Metadata;
import com.kantropos.mvp.repository.MetadataRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MetadataService {
  private final MetadataRepository metadataRepository;
  private final HtmlDecoder htmlDecoder;
  
  public MetadataService(MetadataRepository metadataRepository, HtmlDecoder htmlDecoder) {
    this.metadataRepository = metadataRepository;
    this.htmlDecoder = htmlDecoder;
  }
  
  @Transactional(readOnly = true)
  public MetadataDTO getMetadata(String key) {
    return metadataRepository.findByKey(key)
        .map(this::decodeMetadata).orElseThrow(() -> new MetadataNotFoundException(key));
  }
  
  private MetadataDTO decodeMetadata(Metadata metadata) {
    var decodedTitle = htmlDecoder.doubleUnescapeHtml(metadata.getTitle());
    var decodedAbstract = htmlDecoder.doubleUnescapeHtml(metadata.getPaperAbstract());
    return new MetadataDTO(
        metadata.getPublicationYear(),
        metadata.getAuthors(),
        decodedTitle,
        decodedAbstract
    );
  }
}
