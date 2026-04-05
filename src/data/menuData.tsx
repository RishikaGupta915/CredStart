export const CATEGORIES = ['All', 'Sandwich', 'Burger', 'Toast', 'Snacks', 'Bakery'];

export const FIXED_MENU = [
  // ── Sandwiches ──────────────────────────────────────────
  { id: 'fm-01', name: 'Veg Sandwich',                   credits: 30,  category: 'Sandwich' },
  { id: 'fm-02', name: 'Veg Mayo Sandwich',               credits: 50,  category: 'Sandwich' },
  { id: 'fm-03', name: 'Veg Club Sandwich',               credits: 40,  category: 'Sandwich' },
  { id: 'fm-04', name: 'Mint Cheese Sandwich',            credits: 60,  category: 'Sandwich' },
  { id: 'fm-05', name: 'Egg Sandwich',                    credits: 40,  category: 'Sandwich' },
  { id: 'fm-06', name: 'Egg Club Sandwich',               credits: 55,  category: 'Sandwich' },
  { id: 'fm-07', name: 'Chicken Sandwich',                credits: 30,  category: 'Sandwich' },
  { id: 'fm-08', name: 'Chicken Club Sandwich',           credits: 60,  category: 'Sandwich' },
  { id: 'fm-09', name: 'Sausage Sandwich (Chicken)',      credits: 50,  category: 'Sandwich' },

  // ── Burgers & Hot Dog ────────────────────────────────────
  { id: 'fm-10', name: 'Burger Veg',                      credits: 60,  category: 'Burger'   },
  { id: 'fm-11', name: 'Chicken Burger',                  credits: 70,  category: 'Burger'   },
  { id: 'fm-12', name: 'Hot Dog',                         credits: 60,  category: 'Burger'   },

  // ── Toast ────────────────────────────────────────────────
  { id: 'fm-13', name: 'Bread Omlet',                     credits: 30,  category: 'Toast'    },
  { id: 'fm-14', name: 'Bread Omlet Cheese',              credits: 37,  category: 'Toast'    },
  { id: 'fm-15', name: 'Cheese Toast',                    credits: 30,  category: 'Toast'    },
  { id: 'fm-16', name: 'Veg Masala Toast',                credits: 30,  category: 'Toast'    },
  { id: 'fm-17', name: 'Veg Masala Cheese Toast',         credits: 40,  category: 'Toast'    },
  { id: 'fm-18', name: 'Vegetable Cheese Toast',          credits: 42,  category: 'Toast'    },
  { id: 'fm-19', name: 'Chilly Cheese Toast',             credits: 40,  category: 'Toast'    },
  { id: 'fm-20', name: 'Sweet Corn Cheese Toast',         credits: 40,  category: 'Toast'    },
  { id: 'fm-21', name: 'Paneer Cheese Toast',             credits: 40,  category: 'Toast'    },
  { id: 'fm-22', name: 'Egg Toast',                       credits: 30,  category: 'Toast'    },
  { id: 'fm-23', name: 'Egg Cheese Toast',                credits: 40,  category: 'Toast'    },
  { id: 'fm-24', name: 'Chicken Toast',                   credits: 45,  category: 'Toast'    },
  { id: 'fm-25', name: 'Chicken Cheese Toast',            credits: 50,  category: 'Toast'    },
  { id: 'fm-26', name: 'Chicken Keema Toast',             credits: 50,  category: 'Toast'    },
  { id: 'fm-27', name: 'Chicken Keema Cheese Toast',      credits: 65,  category: 'Toast'    },
  { id: 'fm-28', name: 'Sausage Cheese Toast (Chicken)',  credits: 60,  category: 'Toast'    },

  // ── Snacks ───────────────────────────────────────────────
  { id: 'fm-29', name: 'French Fries',                    credits: 65,  category: 'Snacks'   },
  { id: 'fm-30', name: 'Egg Puff',                        credits: 12,  category: 'Snacks'   },
  { id: 'fm-31', name: 'Veg Puff',                        credits: 12,  category: 'Snacks'   },
  { id: 'fm-32', name: 'Lollipop Chicken Sausage',        credits: 55,  category: 'Snacks'   },

  // ── Bakery ───────────────────────────────────────────────
  { id: 'fm-33', name: 'Egg Less Cake',                   credits: 27,  category: 'Bakery'   },
];

export const DAILY_MENU_CATEGORIES = ['Breakfast', 'Lunch', 'Snacks', 'Dinner', 'Special'];

// Icon mapping by category (using Ionicons / MaterialCommunityIcons names)
export const CATEGORY_ICONS = {
  Sandwich: 'fast-food-outline',
  Burger:   'fast-food-outline',
  Toast:    'restaurant-outline',
  Snacks:   'nutrition-outline',
  Bakery:   'cafe-outline',
  Breakfast:'sunny-outline',
  Lunch:    'restaurant-outline',
  Dinner:   'moon-outline',
  Special:  'star-outline',
  default:  'restaurant-outline',
};