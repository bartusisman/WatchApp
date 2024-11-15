
# API Endpoint Documentation

This document outlines the available endpoints for managing users, watches, transactions, and reviews in the system.

## Users

### Create User
- **URL:** `/users/signup`
- **Method:** `POST`
- **Description:** Registers a new user.
- **Request Body:**
  ```json
  {
    "username": "string",
    "email": "string",
    "password": "string"
  }
  ```
- **Response:** 201 Created, returns the user data.

### Login
- **URL:** `/users/login`
- **Method:** `POST`
- **Description:** Authenticates a user and provides a JWT token.
- **Request Body:**
  ```json
  {
    "username": "string",
    "password": "string"
  }
  ```
- **Response:** 200 OK, returns an access token.

---

## Watches

### Get All Watches
- **URL:** `/watches/`
- **Method:** `GET`
- **Description:** Retrieves a list of all watches.
- **Response:** 200 OK, returns a list of watches.

### Get Watch by ID
- **URL:** `/watches/{watch_id}`
- **Method:** `GET`
- **Description:** Retrieves a specific watch by its ID.
- **Path Parameters:**
  - `watch_id` (integer): ID of the watch.
- **Response:** 200 OK, returns the watch details.

### Create Watch
- **URL:** `/watches/`
- **Method:** `POST`
- **Description:** Creates a new watch listing.
- **Request Body:**
  ```json
  {
    "name": "string",
    "brand": "string",
    "price": number,
    "description": "string"
  }
  ```
- **Response:** 201 Created, returns the created watch data.

### Update Watch
- **URL:** `/watches/{watch_id}`
- **Method:** `PUT`
- **Description:** Updates the details of an existing watch.
- **Path Parameters:**
  - `watch_id` (integer): ID of the watch.
- **Request Body:** Partial update of watch fields.
- **Response:** 200 OK, returns the updated watch data.

### Delete Watch
- **URL:** `/watches/{watch_id}`
- **Method:** `DELETE`
- **Description:** Deletes a specific watch.
- **Path Parameters:**
  - `watch_id` (integer): ID of the watch.
- **Response:** 204 No Content.

---

## Category

### Get Categories
- **URL:** `/watches/categories`
- **Method:** `GET`
- **Description:** Retrieves a list of all watch categories.
- **Response:** 200 OK, returns a list of category data.
  - **Response Body Example:**
    ```json
    [
      {
        "category_id": 1,
        "name": "Diver",
        "description": "Watches designed for underwater diving with high water resistance."
      },
      {
        "category_id": 2,
        "name": "Chronograph",
        "description": "Watches with stopwatch functionality, often used for timing events."
      },
      {
        "category_id": 3,
        "name": "Dress",
        "description": "Elegant watches typically worn with formal attire."
      }
    ]
    ```

### Get Watches by Category
- **URL:** `/watches/categories/{category_id}/watches`
- **Method:** `GET`
- **Description:** Retrieves a list of watches belonging to a specific category.
- **Path Parameters:**
  - `category_id` (integer): ID of the category.
- **Response:** 200 OK, returns a list of watches for the given category.
  - **Response Body Example:**
    ```json
    [
      {
        "model": "Seamaster",
        "reference_number": "Ref_123.45.67",
        "case_material": "Titanium",
        "dial_color": "Black",
        "year": 2020,
        "brand_id": 5,
        "condition_id": 1,
        "status_id": 1,
        "user_id": 12,
        "description": "Omega Seamaster with high water resistance and a durable titanium case.",
        "price": "12000.00",
        "stock": 10,
        "warranty_status": "2 Years Warranty",
        "distributor": "Authorized Dealer",
        "image_data": "iVBORw0KGgoAAAANSUhEUgAAA..."
      }
    ]
  ```
---

## Transactions

### Create Transaction
- **URL:** `/transactions/`
- **Method:** `POST`
- **Description:** Creates a transaction for purchasing a watch.
- **Request Body:**
  ```json
  {
    "watch_id": integer,
    "amount": number,
    "payment_status": "string"
  }
  ```
- **Response:** 201 Created, returns the transaction details.

---

## Reviews

### Create Review
- **URL:** `/reviews/`
- **Method:** `POST`
- **Description:** Adds a review for a purchased watch.
- **Request Body:**
  ```json
  {
    "watch_id": integer,
    "rating": integer,
    "comment": "string"
  }
  ```
- **Response:** 201 Created, returns the review data.

### Get Reviews for Watch
- **URL:** `/reviews/watch/{watch_id}`
- **Method:** `GET`
- **Description:** Retrieves all reviews for a specific watch.
- **Path Parameters:**
  - `watch_id` (integer): ID of the watch.
- **Response:** 200 OK, returns a list of reviews.

---
