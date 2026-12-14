package com.gmak.model;

/**
 * Product review entity mirroring js/advanced.js.
 */
public class Review {
    private final String name;
    private final int rating;
    private final String date;
    private final String comment;

    public Review(String name, int rating, String date, String comment) {
        this.name = name;
        this.rating = rating;
        this.date = date;
        this.comment = comment;
    }

    public String getName() { return name; }
    public int getRating() { return rating; }
    public String getDate() { return date; }
    public String getComment() { return comment; }
}
