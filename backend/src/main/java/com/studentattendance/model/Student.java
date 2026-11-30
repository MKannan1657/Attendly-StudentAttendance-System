package com.studentattendance.model;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.NotBlank;
@Document("students")
public class Student {
  @Id private String id;
  @NotBlank private String name;
  @Indexed(unique=true) @NotBlank private String rollNumber;
  @NotBlank private String department;
  private String email;
  private String phone;
  private boolean active = true;
  public Student() {}
  public String getId(){return id;} public void setId(String v){id=v;}
  public String getName(){return name;} public void setName(String v){name=v;}
  public String getRollNumber(){return rollNumber;} public void setRollNumber(String v){rollNumber=v;}
  public String getDepartment(){return department;} public void setDepartment(String v){department=v;}
  public String getEmail(){return email;} public void setEmail(String v){email=v;}
  public String getPhone(){return phone;} public void setPhone(String v){phone=v;}
  public boolean isActive(){return active;} public void setActive(boolean v){active=v;}
}
