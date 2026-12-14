package com.gmak.model;

/**
 * Contact support request entity mirroring contact.html and js/form-validate.js.
 */
public class ContactMessage {
    private final String name;
    private final String email;
    private final String phone;
    private final String topic;
    private final String message;

    public ContactMessage(String name, String email, String phone, String topic, String message) {
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.topic = topic;
        this.message = message;
    }

    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getTopic() { return topic; }
    public String getMessage() { return message; }
}
