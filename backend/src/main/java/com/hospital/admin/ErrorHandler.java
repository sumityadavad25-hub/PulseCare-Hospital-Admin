package com.hospital.admin;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.dao.DataIntegrityViolationException;
import java.util.*;
@RestControllerAdvice
public class ErrorHandler {
 @ExceptionHandler(ApiException.class) public ResponseEntity<?> api(ApiException e) { return ResponseEntity.status(e.status).body(Map.of("message",e.getMessage())); }
 @ExceptionHandler(MethodArgumentNotValidException.class) public ResponseEntity<?> validation(MethodArgumentNotValidException e) {
  var errors=new LinkedHashMap<String,String>();
  e.getBindingResult().getFieldErrors().forEach(f->errors.putIfAbsent(f.getField(),f.getDefaultMessage()));
  return ResponseEntity.badRequest().body(Map.of("message","Please check the submitted fields","fields",errors));
 }
 @ExceptionHandler(HttpMessageNotReadableException.class) public ResponseEntity<?> invalid() { return ResponseEntity.badRequest().body(Map.of("message","Invalid request format")); }
 @ExceptionHandler(DataIntegrityViolationException.class) public ResponseEntity<?> integrity() { return ResponseEntity.status(409).body(Map.of("message","A duplicate code or referenced record prevents this operation")); }
}
