package com.supersystem.librarysystem.controller;

import com.supersystem.librarysystem.entity.User;
import com.supersystem.librarysystem.Service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
@CrossOrigin
@RestController
@RequestMapping("/auth")
public class LoginController {

    @Autowired
    private UserService userService;

    @PostMapping("/login")
    public String login(@RequestBody User user) {

        User dbUser = userService.login(user.getUsername(), user.getPassword());

        if (dbUser == null) {
            return "登录失败";
        }

        return "登录成功，角色：" + dbUser.getRole();
    }
}