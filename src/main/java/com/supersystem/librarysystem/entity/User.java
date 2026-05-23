package com.supersystem.librarysystem.entity;

import lombok.Data;

@Data
public class User {

    private Integer id;

    private String username;

    private String password;

    private String role;

    private String createTime;
}