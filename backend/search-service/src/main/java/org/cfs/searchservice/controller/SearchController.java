package org.cfs.searchservice.controller;


import lombok.RequiredArgsConstructor;
import org.cfs.searchservice.dto.SearchResponse;
import org.cfs.searchservice.service.SearchService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/search")
@RequiredArgsConstructor
public class SearchController {
    private final SearchService searchService;
    @GetMapping
    public ResponseEntity<SearchResponse> search(@RequestParam("q")String query,
                                                 @RequestHeader("X-User-Id")Long id){
        return ResponseEntity.ok(searchService.search(query , id));
    }

}
