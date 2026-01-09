package com.mpg.kantropos.service;

import com.mpg.kantropos.model.Metadata;
import com.mpg.kantropos.repository.MetadataRepository;
import org.springframework.stereotype.Service;

@Service
public class MetadataService {
  private final MetadataRepository metadataRepository;
  private final HtmlDecoder htmlDecoder;

  public MetadataService(MetadataRepository metadataRepository, HtmlDecoder htmlDecoder) {
    this.metadataRepository = metadataRepository;
    this.htmlDecoder = htmlDecoder;
  }

  public Metadata getMetadata(String key, String corpus) {
    return metadataRepository
        .findByKeyAndCorpus(key, corpus)
        .map(this::decodeMetadata)
        .orElse(new Metadata());
  }

  private Metadata decodeMetadata(Metadata metadata) {
    var decodedTitle = htmlDecoder.doubleUnescapeHtml(metadata.getTitle());
    var decodedAbstract = htmlDecoder.doubleUnescapeHtml(metadata.getPaperAbstract());
    return new Metadata(
        metadata.getKey(),
        metadata.getPublicationYear(),
        metadata.getAuthors(),
        decodedTitle,
        decodedAbstract,
        metadata.getCorpus());
  }
}
