package com.sphospitals.hms.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import jakarta.servlet.http.HttpServletRequest;

@Controller
public class SpaRedirectController {

    @GetMapping(value = {
        "/{path:[^\\.]*}",
        "/**/{path:[^\\.]*}"
    })
    public String redirect(HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path.startsWith("/api")) {
            return "forward:/error";
        }
        return "forward:/index.html";
    }
}
