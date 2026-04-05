PRODUCT REQUIREMENT DOCUMENT (PRD)
1. Product Overview

Product Name: CredStart – Mess Credit Ordering System

Platform: Mobile App (React Native Expo)

Users:

Student
Admin (Mess/Canteen Manager)

Purpose:
Provide a digital credit-based food ordering system where students can order meals using credits and admins can manage menu and orders efficiently.

Core Idea:
Students use credits to order food from a fixed or daily menu. Admins manage menu items and track orders.

2. Goals
Primary Goals
Remove manual mess coupon system
Provide digital credit wallet
Fast order placement
Admin dashboard for managing orders
Daily menu flexibility
Smooth UX similar to food delivery apps
Secondary Goals
Reduce queue waiting time
Track spending behavior
Provide analytics to admin
3. User Personas
Student
Has credit balance
Orders meals
Tracks history
Views active orders
Admin
Adds daily meals
Views orders
Marks orders completed
Views students and balances
Maintains fixed menu
4. Core Features
4.1 Authentication
Login Method

OTP based login

Roles
Student
Admin
Authentication Flow
User selects role
Enter email
Receive OTP
Verify OTP
Redirect based on role
Tech Implementation
Firebase Auth OR custom Node OTP service
JWT session storage
AsyncStorage for persistence
5. App Flow Overview

LOGIN FLOW
Login Screen
→ Role Selection
→ Email Input
→ OTP verification

REDIRECT

Student → Student Dashboard
Admin → Admin Dashboard

6. Student Flow
6.1 Dashboard

Displays:

Credits Left
Eat Now button
In Progress Orders
Order History

6.2 Eat Now Flow

User sees:

Categories
Food list
Cart summary

Menu includes:

Fixed Menu (constant)

Veg Sandwich 30
Veg Mayo Sandwich 50
Veg Club Sandwich 40
Mint Cheese Sandwich 60
Egg Sandwich 40
Egg Club Sandwich 55
Chicken Sandwich 30
Chicken Club Sandwich 60
Sausage Sandwich Chicken 50
Burger Veg 60
Chicken Burger 70
Hot Dog 60
Bread Omlet 30
Bread Omlet Cheese 37
Cheese Toast 30
Veg Masala Toast 30
Veg Masala Cheese Toast 40
Vegetable Cheese Toast 42
Chilly Cheese Toast 40
Sweet Corn Cheese Toast 40
Paneer Cheese Toast 40
Egg Toast 30
Egg Cheese Toast 40
Chicken Toast 45
Chicken Cheese Toast 50
Chicken Keama Toast 50
Chicken Keama Cheese Toast 65
Sausage Cheese Toast Chicken 60
French Fries 65
Egg Puff 12
Lollipop Chicken Sausage 55
Egg Less Cake 27
Veg Puff 12

Dynamic Menu (Admin controlled)

Admin can add:

Item name
Credits price
Category

Example:
Choco Pastry 120

Order Flow

Select item
Add quantity
View cart
Submit order

Order stored as:

status = preparing

6.3 In Progress Screen

Displays:

Order ID
Items
Total credits
Status preparing

6.4 History Screen

Displays:

Past orders
Date
Items
Credits used

7. Admin Flow
7.1 Dashboard

Displays:

Total students
Live orders
Menu management

7.2 Check Orders

Admin can:

View live orders
View student id
View items
Mark order completed

Order status updates in realtime

7.3 Daily Meal Update

Admin can add:

Item name
Credits
Category

Saved in DB as dynamic menu

7.4 Fixed Menu View

Read only list

Cannot edit

7.5 Student Management

Admin can:

View students
Search student
View credits balance

8. Functional Requirements
8.1 Student

Login with OTP
View credits
Browse menu
Add items
Place order
View active order
View order history

8.2 Admin

Login with OTP
View orders
Add daily menu
View fixed menu
View students

9. Non Functional Requirements

Fast navigation
Offline safe state
Secure authentication
Scalable backend
Reusable components

10. Technical Stack

Frontend
React Native Expo
NativeWind (Tailwind for RN)
React Navigation

Backend
Node.js Express OR Firebase
MongoDB OR Firestore

Auth
Firebase OTP OR custom OTP

State Management
Context API OR Redux Toolkit

11. Folder Structure
root
│
├── App.tsx
├── package.json
│
└── src
    │
    ├── components
    │   ├── FoodCard.tsx
    │   ├── CreditCard.tsx
    │   ├── OrderCard.tsx
    │   ├── CategoryTabs.tsx
    │   ├── BottomNav.tsx
    │   ├── InputField.tsx
    │   ├── OTPInput.tsx
    │
    ├── screens
    │   ├── auth
    │   │   ├── LoginScreen.tsx
    │
    │   ├── student
    │   │   ├── StudentDashboard.tsx
    │   │   ├── EatNowScreen.tsx
    │   │   ├── InProgressScreen.tsx
    │   │   ├── HistoryScreen.tsx
    │
    │   ├── admin
    │   │   ├── AdminDashboard.tsx
    │   │   ├── CheckOrdersScreen.tsx
    │   │   ├── DailyMenuScreen.tsx
    │   │   ├── FixedMenuScreen.tsx
    │   │   ├── StudentsScreen.tsx
    │
    ├── navigation
    │   ├── RootNavigator.tsx
    │   ├── StudentNavigator.tsx
    │   ├── AdminNavigator.tsx
    │
    ├── data
    │   ├── fixedMenu.ts
    │
    ├── context
    │   ├── AuthContext.tsx
    │   ├── OrderContext.tsx
    │
    ├── services
    │   ├── authService.ts
    │   ├── orderService.ts
    │   ├── menuService.ts
    │
    ├── utils
    │   ├── constants.ts
12. Database Schema
User
id
email
role
credits
createdAt
Menu Item
id
name
price
category
isFixed
createdBy
Order
id
userId
items[]
totalCredits
status
createdAt

status values:
pending
preparing
completed

13. Navigation Flow

RootNavigator

if not logged in
→ Auth stack

if role student
→ Student stack

if role admin
→ Admin stack

14. Implementation Phases
Phase 1

Project setup

install expo
install nativewind
setup navigation

Phase 2

Authentication

login screen
otp ui
auth context

Phase 3

Student UI

dashboard
eat now
cart logic

Phase 4

Admin UI

orders screen
menu management

Phase 5

Backend integration

api endpoints
database schema

Phase 6

Testing

navigation testing
edge cases

Phase 7

Polish

animations
loading states
error states

15. Example Fixed Menu File
export const fixedMenu = [
{ name:"Veg Sandwich", price:30 },
{ name:"Veg Mayo Sandwich", price:50 },
{ name:"Veg Club Sandwich", price:40 },
{ name:"Mint Cheese Sandwich", price:60 },
{ name:"Egg Sandwich", price:40 },
{ name:"Egg Club Sandwich", price:55 },
{ name:"Chicken Sandwich", price:30 },
{ name:"Chicken Club Sandwich", price:60 },
{ name:"Sausage Sandwich Chicken", price:50 },
{ name:"Burger Veg", price:60 },
{ name:"Chicken Burger", price:70 },
{ name:"Hot Dog", price:60 },
{ name:"Bread Omlet", price:30 },
{ name:"Bread Omlet Cheese", price:37 },
{ name:"Cheese Toast", price:30 },
{ name:"Veg Masala Toast", price:30 },
{ name:"Veg Masala Cheese Toast", price:40 },
{ name:"Vegetable Cheese Toast", price:42 },
{ name:"Chilly Cheese Toast", price:40 },
{ name:"Sweet Corn Cheese Toast", price:40 },
{ name:"Paneer Cheese Toast", price:40 },
{ name:"Egg Toast", price:30 },
{ name:"Egg Cheese Toast", price:40 },
{ name:"Chicken Toast", price:45 },
{ name:"Chicken Cheese Toast", price:50 },
{ name:"Chicken Keama Toast", price:50 },
{ name:"Chicken Keama Cheese Toast", price:65 },
{ name:"Sausage Cheese Toast Chicken", price:60 },
{ name:"French Fries", price:65 },
{ name:"Egg Puff", price:12 },
{ name:"Lollipop Chicken Sausage", price:55 },
{ name:"Egg Less Cake", price:27 },
{ name:"Veg Puff", price:12 }
]