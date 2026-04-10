package com.reparaciones.front.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class VistaPrincipalController {

    @GetMapping ("/vista")
    public String mostrarVistaPrincipal(){

        return "vistaPrincipal"; // devuelve  el arcghivo HTML sin  extencion
    }
}
