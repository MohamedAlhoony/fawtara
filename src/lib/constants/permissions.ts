/**
 * Frontend Permission Keys
 * These keys are used throughout the frontend for permission checks
 * Each permission key should match with backend permission system
 */

export const FrontendPermissions = {
  // ============================================
  // USER MANAGEMENT SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_USER_MANAGEMENT: 'menu:section-user-management',
  MENU_USERS: 'menu:users',
  MENU_ROLES: 'menu:roles',
  MENU_PERMISSIONS: 'menu:permissions',
  
  // Users Actions
  USERS_VIEW_DETAILS: 'users:view-details',
  USERS_VIEW_TRANSACTIONS: 'users:view-transactions',
  USERS_CREATE: 'users:create',
  USERS_EDIT: 'users:edit',
  USERS_DELETE: 'users:delete',
  USERS_ENABLE: 'users:enable',
  USERS_DISABLE: 'users:disable',
  USERS_EXPORT: 'users:export',
  USERS_RESTORE: 'users:restore',
  USERS_MANAGE_NOTIFICATION_SETTINGS: 'users:manage-notification-settings',
  
  // Roles Actions
  ROLES_VIEW_DETAILS: 'roles:view-details',
  ROLES_CREATE: 'roles:create',
  ROLES_EDIT: 'roles:edit',
  ROLES_DELETE: 'roles:delete',
  ROLES_ASSIGN_PERMISSIONS: 'roles:assign-permissions',
  ROLES_EXPORT: 'roles:export',
  
  // Permissions Actions
  PERMISSIONS_VIEW_DETAILS: 'permissions:view-details',
  PERMISSIONS_CREATE: 'permissions:create',
  PERMISSIONS_EDIT: 'permissions:edit',
  PERMISSIONS_DELETE: 'permissions:delete',
  PERMISSIONS_EXPORT: 'permissions:export',
  
  // ============================================
  // PURCHASE REQUESTS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_PURCHASE_REQUESTS: 'menu:section-purchase-requests',
  MENU_PURCHASE_REQUESTS_MANAGEMENT: 'menu:purchase-requests-management',
  MENU_PENDING_PURCHASE_REQUESTS: 'menu:pending-purchase-requests',
  MENU_PURCHASE_INVOICES: 'menu:purchase-invoices',
  
  // Purchase Requests Actions
  PURCHASE_REQUESTS_VIEW_DETAILS: 'purchase-requests:view-details',
  PURCHASE_REQUESTS_CREATE: 'purchase-requests:create',
  PURCHASE_REQUESTS_EDIT: 'purchase-requests:edit',
  PURCHASE_REQUESTS_DELETE: 'purchase-requests:delete',
  PURCHASE_REQUESTS_CANCEL: 'purchase-requests:cancel',
  PURCHASE_REQUESTS_APPROVE_GM: 'purchase-requests:approve-gm',
  PURCHASE_REQUESTS_REJECT_GM: 'purchase-requests:reject-gm',
  PURCHASE_REQUESTS_APPROVE_FM: 'purchase-requests:approve-fm',
  PURCHASE_REQUESTS_REJECT_FM: 'purchase-requests:reject-fm',
  PURCHASE_REQUESTS_APPROVE_TR: 'purchase-requests:approve-tr',
  PURCHASE_REQUESTS_REJECT_TR: 'purchase-requests:reject-tr',
  PURCHASE_REQUESTS_EXPORT: 'purchase-requests:export',
  
  // Purchase Invoices Actions
  PURCHASE_INVOICES_VIEW_DETAILS: 'purchase-invoices:view-details',
  PURCHASE_INVOICES_CREATE: 'purchase-invoices:create',
  PURCHASE_INVOICES_EDIT: 'purchase-invoices:edit',
  PURCHASE_INVOICES_DELETE: 'purchase-invoices:delete',
  PURCHASE_INVOICES_RESTORE: 'purchase-invoices:restore',
  PURCHASE_INVOICES_VIEW_BATCHES: 'purchase-invoices:view-batches',
  PURCHASE_INVOICES_VIEW_PAYMENTS: 'purchase-invoices:view-payments',
  PURCHASE_INVOICES_ADD_PAYMENT: 'purchase-invoices:add-payment',
  PURCHASE_INVOICES_UPDATE_PAYMENT: 'purchase-invoices:update-payment',
  PURCHASE_INVOICES_EXPORT: 'purchase-invoices:export',
  PURCHASE_INVOICES_IMPORT_CARDS: 'purchase-invoices:import-cards',
  PURCHASE_INVOICES_FREEZE_BATCH: 'purchase-invoices:freeze-batch',
  PURCHASE_INVOICES_UNFREEZE_BATCH: 'purchase-invoices:unfreeze-batch',
  PURCHASE_INVOICES_DELETE_BATCH: 'purchase-invoices:delete-batch',
  PURCHASE_INVOICES_REGISTER_PAYMENT: 'purchase-invoices:register-payment',
  PURCHASE_INVOICES_ADD_BATCHES: 'purchase-invoices:add-batches',
  
  // ============================================
  // INVENTORY SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_INVENTORY: 'menu:section-inventory',
  MENU_INVENTORY_CARDS: 'menu:inventory-cards',
  MENU_INVENTORY_CURRENT: 'menu:inventory-current',
  MENU_INVENTORY_IMPORT_JOBS: 'menu:inventory-import-jobs',
  MENU_INVENTORY_SOLD_CARDS: 'menu:inventory-sold-cards',
  MENU_INVENTORY_LOCAL_CARDS: 'menu:inventory-local-cards',
  MENU_INVENTORY_INTERNATIONAL_CARDS: 'menu:inventory-international-cards',
  MENU_INVENTORY_SOLD_CARDS_REPORT: 'menu:inventory-sold-cards-report',

  // Inventory Actions
  INVENTORY_VIEW_DETAILS: 'inventory:view-details',
  INVENTORY_VIEW_CARDS: 'inventory:view-cards',
  INVENTORY_VIEW_CURRENT: 'inventory:view-current',
  INVENTORY_IMPORT: 'inventory:import',
  INVENTORY_VIEW_IMPORT_JOBS: 'inventory:view-import-jobs',
  INVENTORY_EXPORT: 'inventory:export',
  INVENTORY_UPDATE_STATUS: 'inventory:update-status',
  INVENTORY_VIEW_PRINT_DETAILS: 'inventory:view-print-details',
  INVENTORY_REQUEST_SOLD_CARDS_EXPORT_OTP: 'inventory:request-sold-cards-export-otp',
  INVENTORY_EXPORT_SOLD_CARDS_FINANCIAL_DATA: 'inventory:export-sold-cards-financial-data',
  
  // ============================================
  // CATEGORIES SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_CATEGORIES: 'menu:section-categories',
  MENU_CATEGORIES_LIST: 'menu:categories-list',
  MENU_SUBCATEGORIES: 'menu:subcategories',
  MENU_CARD_TEMPLATES: 'menu:card-templates',
  MENU_BRANDS: 'menu:brands',
  MENU_CARD_PRODUCTS: 'menu:card-products',
  
  // Categories Actions
  CATEGORIES_VIEW_DETAILS: 'categories:view-details',
  CATEGORIES_CREATE: 'categories:create',
  CATEGORIES_EDIT: 'categories:edit',
  CATEGORIES_DELETE: 'categories:delete',
  CATEGORIES_ENABLE: 'categories:enable',
  CATEGORIES_DISABLE: 'categories:disable',
  CATEGORIES_EXPORT: 'categories:export',
  
  // Subcategories Actions
  SUBCATEGORIES_VIEW_DETAILS: 'subcategories:view-details',
  SUBCATEGORIES_CREATE: 'subcategories:create',
  SUBCATEGORIES_EDIT: 'subcategories:edit',
  SUBCATEGORIES_DELETE: 'subcategories:delete',
  SUBCATEGORIES_ENABLE: 'subcategories:enable',
  SUBCATEGORIES_DISABLE: 'subcategories:disable',
  SUBCATEGORIES_EXPORT: 'subcategories:export',
  
  // Card Templates Actions
  CARD_TEMPLATES_VIEW_DETAILS: 'card-templates:view-details',
  CARD_TEMPLATES_CREATE: 'card-templates:create',
  CARD_TEMPLATES_EDIT: 'card-templates:edit',
  CARD_TEMPLATES_DELETE: 'card-templates:delete',
  CARD_TEMPLATES_ENABLE: 'card-templates:enable',
  CARD_TEMPLATES_DISABLE: 'card-templates:disable',
  CARD_TEMPLATES_EXPORT: 'card-templates:export',
  
  // Brands Actions
  BRANDS_VIEW_DETAILS: 'brands:view-details',
  BRANDS_CREATE: 'brands:create',
  BRANDS_EDIT: 'brands:edit',
  BRANDS_DELETE: 'brands:delete',
  BRANDS_ENABLE: 'brands:enable',
  BRANDS_DISABLE: 'brands:disable',
  BRANDS_EXPORT: 'brands:export',
  
  // Card Products Actions
  CARD_PRODUCTS_VIEW_DETAILS: 'card-products:view-details',
  CARD_PRODUCTS_CREATE: 'card-products:create',
  CARD_PRODUCTS_EDIT: 'card-products:edit',
  CARD_PRODUCTS_DELETE: 'card-products:delete',
  CARD_PRODUCTS_ENABLE: 'card-products:enable',
  CARD_PRODUCTS_DISABLE: 'card-products:disable',
  CARD_PRODUCTS_EXPORT: 'card-products:export',
  CARD_PRODUCTS_SET_BUYER_PRICE: 'card-products:set-buyer-price',
  CARD_PRODUCTS_SET_RESELLER_PRICE: 'card-products:set-reseller-price',
  CARD_PRODUCTS_DELETE_BUYER_PRICE: 'card-products:delete-buyer-price',
  CARD_PRODUCTS_DELETE_RESELLER_PRICE: 'card-products:delete-reseller-price',
  CARD_PRODUCTS_PURCHASE_CAPS_VIEW: 'card-products:purchase-caps-view',
  CARD_PRODUCTS_PURCHASE_CAPS_CREATE: 'card-products:purchase-caps-create',
  CARD_PRODUCTS_PURCHASE_CAPS_EDIT: 'card-products:purchase-caps-edit',
  CARD_PRODUCTS_PURCHASE_CAPS_DELETE: 'card-products:purchase-caps-delete',
  CARD_PRODUCTS_RESTORE: 'card-products:restore',
  
  // ============================================
  // SUPPLIERS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_SUPPLIERS: 'menu:section-suppliers',
  MENU_SUPPLIERS_LIST: 'menu:suppliers-list',
  
  // Suppliers Actions
  SUPPLIERS_VIEW_DETAILS: 'suppliers:view-details',
  SUPPLIERS_CREATE: 'suppliers:create',
  SUPPLIERS_EDIT: 'suppliers:edit',
  SUPPLIERS_DELETE: 'suppliers:delete',
  SUPPLIERS_ENABLE: 'suppliers:enable',
  SUPPLIERS_DISABLE: 'suppliers:disable',
  SUPPLIERS_EXPORT: 'suppliers:export',
  SUPPLIERS_MANAGE_BALANCE: 'suppliers:manage-balance',
  SUPPLIERS_VIEW_BALANCE: 'suppliers:view-balance',
  SUPPLIERS_TOPUP_BALANCE: 'suppliers:topup-balance',
  SUPPLIERS_WITHDRAW_BALANCE: 'suppliers:withdraw-balance',
  
  // ============================================
  // CURRENCIES SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_CURRENCIES: 'menu:section-currencies',
  MENU_CURRENCIES_LIST: 'menu:currencies-list',
  
  // Currencies Actions
  CURRENCIES_VIEW_DETAILS: 'currencies:view-details',
  CURRENCIES_CREATE: 'currencies:create',
  CURRENCIES_EDIT: 'currencies:edit',
  CURRENCIES_DELETE: 'currencies:delete',
  CURRENCIES_ENABLE: 'currencies:enable',
  CURRENCIES_DISABLE: 'currencies:disable',
  CURRENCIES_RESTORE: 'currencies:restore',
  CURRENCIES_EXPORT: 'currencies:export',
  CURRENCIES_VIEW_HISTORY: 'currencies:view-history',
  

  
  // ============================================
  // TREASURY SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_TREASURY: 'menu:section-treasury',
  MENU_TREASURY_LIST: 'menu:treasury-list',
  MENU_TREASURY_TRANSACTIONS: 'menu:treasury-transactions',
  MENU_TREASURY_ADD_CASH: 'menu:treasury-add-cash',
  MENU_TREASURY_WITHDRAW_CASH: 'menu:treasury-withdraw-cash',
  MENU_TREASURY_ADD_CHEQUE: 'menu:treasury-add-cheque',
  MENU_TREASURY_WITHDRAW_CHEQUE: 'menu:treasury-withdraw-cheque',
  MENU_TREASURY_TRANSFER_CASH: 'menu:treasury-transfer-cash',
  MENU_TREASURY_TRANSFER_CHEQUE: 'menu:treasury-transfer-cheque',
  
  // Treasury Actions
  TREASURY_VIEW_DETAILS: 'treasury:view-details',
  TREASURY_VIEW_BALANCE: 'treasury:view-balance',
  TREASURY_CREATE: 'treasury:create',
  TREASURY_EDIT: 'treasury:edit',
  TREASURY_ADD_CASH: 'treasury:add-cash',
  TREASURY_WITHDRAW_CASH: 'treasury:withdraw-cash',
  TREASURY_ADD_CHEQUE: 'treasury:add-cheque',
  TREASURY_WITHDRAW_CHEQUE: 'treasury:withdraw-cheque',
  TREASURY_TRANSFER_CASH: 'treasury:transfer-cash',
  TREASURY_TRANSFER_CHEQUE: 'treasury:transfer-cheque',
  TREASURY_EXPORT: 'treasury:export',
  TREASURY_MANAGE_ACCESS: 'treasury:manage-access',
  TREASURY_VIEW_ACCESS: 'treasury:view-access',
  
  // Treasury Access Menu
  MENU_TREASURY_ACCESS_MANAGEMENT: 'menu:treasury-access-management',
  
  // ============================================
  // COLLECTION PACKAGES SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_COLLECTION_PACKAGES: 'menu:section-collection-packages',
  MENU_COLLECTION_PACKAGES_LIST: 'menu:collection-packages-list',
  MENU_COLLECTION_PACKAGES_EXTENSION_REQUESTS: 'menu:collection-packages-extension-requests',
  
  // Collection Packages Actions
  COLLECTION_PACKAGES_VIEW_DETAILS: 'collection-packages:view-details',
  COLLECTION_PACKAGES_CREATE: 'collection-packages:create',
  COLLECTION_PACKAGES_EDIT: 'collection-packages:edit',
  COLLECTION_PACKAGES_DELETE: 'collection-packages:delete',
  COLLECTION_PACKAGES_ENABLE: 'collection-packages:enable',
  COLLECTION_PACKAGES_DISABLE: 'collection-packages:disable',
  COLLECTION_PACKAGES_VIEW_SCHEDULES: 'collection-packages:view-schedules',
  COLLECTION_PACKAGES_CREATE_SCHEDULE: 'collection-packages:create-schedule',
  COLLECTION_PACKAGES_EDIT_SCHEDULE: 'collection-packages:edit-schedule',
  COLLECTION_PACKAGES_DELETE_SCHEDULE: 'collection-packages:delete-schedule',
  COLLECTION_PACKAGES_EXTENSION_REQUESTS_VIEW: 'collection-packages:extension-requests-view',
  COLLECTION_PACKAGES_EXTENSION_REQUESTS_APPROVE: 'collection-packages:extension-requests-approve',
  COLLECTION_PACKAGES_EXTENSION_REQUESTS_REJECT: 'collection-packages:extension-requests-reject',
  COLLECTION_PACKAGES_MANUAL_CHECK: 'collection-packages:manual-check',
  COLLECTION_PACKAGES_FORCE_SUSPEND_USER: 'collection-packages:force-suspend-user',
  COLLECTION_PACKAGES_REACTIVATE_USER: 'collection-packages:reactivate-user',
  COLLECTION_PACKAGES_ASSIGN_USER: 'collection-packages:assign-user',
  COLLECTION_PACKAGES_SET_DEFAULT: 'collection-packages:set-default',
  
  // ============================================
  // BUYERS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_BUYERS: 'menu:section-buyers',
  MENU_BUYERS_TYPES: 'menu:buyers-types',
  MENU_BUYERS_LIST: 'menu:buyers-list',
  
  // Buyers Actions
  BUYERS_VIEW_DETAILS: 'buyers:view-details',
  BUYERS_CREATE: 'buyers:create',
  BUYERS_EDIT: 'buyers:edit',
  BUYERS_DELETE: 'buyers:delete',
  BUYERS_RESTORE: 'buyers:restore',
  BUYERS_ENABLE: 'buyers:enable',
  BUYERS_DISABLE: 'buyers:disable',
  BUYERS_EXPORT: 'buyers:export',
  BUYERS_TYPES_VIEW: 'buyers:types-view',
  BUYERS_TYPES_CREATE: 'buyers:types-create',
  BUYERS_TYPES_EDIT: 'buyers:types-edit',
  BUYERS_TYPES_DELETE: 'buyers:types-delete',
  BUYERS_TYPES_RESTORE: 'buyers:types-restore',
  
  // ============================================
  // RESELLERS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_RESELLERS: 'menu:section-resellers',
  MENU_RESELLERS_TYPES: 'menu:resellers-types',
  MENU_RESELLERS_LIST: 'menu:resellers-list',
  MENU_RESELLERS_TOPUPS_REQUESTS: 'menu:resellers-topups-requests',
  MENU_RESELLERS_CREATION_REQUESTS: 'menu:resellers-creation-requests',
  
  // Resellers Actions
  RESELLERS_VIEW_DETAILS: 'resellers:view-details',
  RESELLERS_CREATE: 'resellers:create',
  RESELLERS_EDIT: 'resellers:edit',
  RESELLERS_DELETE: 'resellers:delete',
  RESELLERS_ENABLE: 'resellers:enable',
  RESELLERS_DISABLE: 'resellers:disable',
  RESELLERS_EXPORT: 'resellers:export',
  RESELLERS_TYPES_VIEW: 'resellers:types-view',
  RESELLERS_TYPES_CREATE: 'resellers:types-create',
  RESELLERS_TYPES_EDIT: 'resellers:types-edit',
  RESELLERS_TYPES_RESTORE: 'resellers:types-restore',
  RESELLERS_TYPES_DELETE: 'resellers:types-delete',
  RESELLERS_TOPUPS_VIEW: 'resellers:topups-view',
  RESELLERS_TOPUPS_APPROVE: 'resellers:topups-approve',
  RESELLERS_TOPUPS_REJECT: 'resellers:topups-reject',
  RESELLERS_CREATION_REQUESTS_VIEW: 'resellers:creation-requests-view',
  RESELLERS_CREATION_REQUESTS_APPROVE: 'resellers:creation-requests-approve',
  RESELLERS_CREATION_REQUESTS_REJECT: 'resellers:creation-requests-reject',
  RESELLERS_UPDATE_CREDIT_LIMIT: 'resellers:update-credit-limit',
  RESELLERS_RESTORE: 'resellers:restore',
  RESELLERS_EXTEND_DEBT_VALIDITY: 'resellers:extend-debt-validity',
  RESELLERS_VIEW_ACCOUNT_STATEMENT: 'resellers:view-account-statement',
  
  // ============================================
  // AGENTS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_AGENTS: 'menu:section-agents',
  MENU_AGENTS_LIST: 'menu:agents-list',
  
  // Agents Actions
  AGENTS_VIEW_DETAILS: 'agents:view-details',
  AGENTS_CREATE: 'agents:create',
  AGENTS_EDIT: 'agents:edit',
  AGENTS_DELETE: 'agents:delete',
  AGENTS_ENABLE: 'agents:enable',
  AGENTS_DISABLE: 'agents:disable',
  AGENTS_EXPORT: 'agents:export',
  AGENTS_VIEW_RESELLERS: 'agents:view-resellers',
  AGENTS_VIEW_DELIVERIES: 'agents:view-deliveries',
  AGENTS_VIEW_DASHBOARD: 'agents:view-dashboard',
  AGENTS_VIEW_SETTLEMENTS: 'agents:view-settlements',
  AGENTS_TOPUP_BALANCE: 'agents:topup-balance',
  AGENTS_COLLECT_DEBT: 'agents:collect-debt',
  AGENTS_DELIVER_TO_ADMIN: 'agents:deliver-to-admin',
  AGENTS_PROFIT_SETTLEMENT: 'agents:profit-settlement',
  AGENTS_DOWNLOAD_RECEIPT: 'agents:download-receipt',
  AGENTS_UPDATE_CREDIT_LIMIT: 'agents:update-credit-limit',
  AGENTS_EXTEND_DEBT_VALIDITY: 'agents:extend-debt-validity',
  AGENTS_UPDATE_COMMISSION_RATE: 'agents:update-commission-rate',
  AGENTS_GET_DELIVERIES_REPORT: 'agents:get-deliveries-report',
  AGENTS_GET_PERFORMANCE_REPORT: 'agents:get-performance-report',
  
  // ============================================
  // POS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_POS: 'menu:section-pos',
  MENU_POS_DEVICES: 'menu:pos-devices',
  MENU_POS_TYPES: 'menu:pos-types',
  MENU_POS_WAREHOUSES: 'menu:pos-warehouses',
  
  // POS Devices Actions
  POS_DEVICES_VIEW_DETAILS: 'pos-devices:view-details',
  POS_DEVICES_CREATE: 'pos-devices:create',
  POS_DEVICES_EDIT: 'pos-devices:edit',
  POS_DEVICES_DELETE: 'pos-devices:delete',
  POS_DEVICES_ASSIGN: 'pos-devices:assign',
  POS_DEVICES_UNASSIGN: 'pos-devices:unassign',
  POS_DEVICES_UPDATE_STATUS: 'pos-devices:update-status',
  POS_DEVICES_VIEW_HISTORY: 'pos-devices:view-history',
  POS_DEVICES_EXPORT: 'pos-devices:export',
  
  // POS Types Actions
  POS_TYPES_VIEW_DETAILS: 'pos-types:view-details',
  POS_TYPES_CREATE: 'pos-types:create',
  POS_TYPES_EDIT: 'pos-types:edit',
  POS_TYPES_DELETE: 'pos-types:delete',
  
  // POS Warehouses Actions
  POS_WAREHOUSES_VIEW_DETAILS: 'pos-warehouses:view-details',
  POS_WAREHOUSES_CREATE: 'pos-warehouses:create',
  POS_WAREHOUSES_EDIT: 'pos-warehouses:edit',
  POS_WAREHOUSES_DELETE: 'pos-warehouses:delete',
  POS_WAREHOUSES_ENABLE: 'pos-warehouses:enable',
  POS_WAREHOUSES_DISABLE: 'pos-warehouses:disable',
  
  // ============================================
  // SETTINGS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_SETTINGS: 'menu:section-settings',
  MENU_ZONES: 'menu:zones',
  MENU_CITIES: 'menu:cities',
  MENU_REGIONS: 'menu:regions',
  MENU_MOBILE_SLIDERS: 'menu:mobile-sliders',
  
  // Zones Actions
  ZONES_VIEW_DETAILS: 'zones:view-details',
  ZONES_CREATE: 'zones:create',
  ZONES_EDIT: 'zones:edit',
  ZONES_DELETE: 'zones:delete',
  ZONES_ENABLE: 'zones:enable',
  ZONES_DISABLE: 'zones:disable',
  ZONES_EXPORT: 'zones:export',
  
  // Cities Actions
  CITIES_VIEW_DETAILS: 'cities:view-details',
  CITIES_CREATE: 'cities:create',
  CITIES_EDIT: 'cities:edit',
  CITIES_DELETE: 'cities:delete',
  CITIES_ENABLE: 'cities:enable',
  CITIES_DISABLE: 'cities:disable',
  CITIES_EXPORT: 'cities:export',
  
  // Regions Actions
  REGIONS_VIEW_DETAILS: 'regions:view-details',
  REGIONS_CREATE: 'regions:create',
  REGIONS_EDIT: 'regions:edit',
  REGIONS_DELETE: 'regions:delete',
  REGIONS_ENABLE: 'regions:enable',
  REGIONS_DISABLE: 'regions:disable',
  REGIONS_EXPORT: 'regions:export',
  
  // Mobile Sliders Actions
  MOBILE_SLIDERS_VIEW_DETAILS: 'mobile-sliders:view-details',
  MOBILE_SLIDERS_CREATE: 'mobile-sliders:create',
  MOBILE_SLIDERS_EDIT: 'mobile-sliders:edit',
  MOBILE_SLIDERS_DELETE: 'mobile-sliders:delete',
  MOBILE_SLIDERS_ENABLE: 'mobile-sliders:enable',
  MOBILE_SLIDERS_DISABLE: 'mobile-sliders:disable',
  MOBILE_SLIDERS_EXPORT: 'mobile-sliders:export',
  
  // ============================================
  // COMPLAINTS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_COMPLAINTS: 'menu:section-complaints',
  MENU_COMPLAINTS_LIST: 'menu:complaints-list',
  
  // Complaints Actions
  COMPLAINTS_VIEW_DETAILS: 'complaints:view-details',
  COMPLAINTS_CREATE: 'complaints:create',
  COMPLAINTS_EDIT: 'complaints:edit',
  COMPLAINTS_DELETE: 'complaints:delete',
  COMPLAINTS_MARK_VIEW: 'complaints:mark-read',
  COMPLAINTS_EXPORT: 'complaints:export',
  
  // ============================================
  // NOTIFICATIONS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_NOTIFICATIONS: 'menu:section-notifications',
  MENU_NOTIFICATIONS_LIST: 'menu:notifications-list',
  
  // Notifications Actions
  NOTIFICATIONS_VIEW_DETAILS: 'notifications:view-details',
  NOTIFICATIONS_CREATE: 'notifications:create',
  NOTIFICATIONS_EDIT: 'notifications:edit',
  NOTIFICATIONS_DELETE: 'notifications:delete',
  NOTIFICATIONS_SEND: 'notifications:send',
  NOTIFICATIONS_EXPORT: 'notifications:export',
  
  // ============================================
  // REPORTS SECTION
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_REPORTS: 'menu:section-reports',
  MENU_REPORTS_MERCHANT_DEBTS: 'menu:reports-merchant-debts',
  MENU_REPORTS_AGENT_DEBTS: 'menu:reports-agent-debts',
  MENU_REPORTS_RESELLER_SALES: 'menu:reports-reseller-sales',
  MENU_REPORTS_PRODUCT_SALES: 'menu:reports-product-sales',
  MENU_REPORTS_OPENING_BALANCE: 'menu:reports-opening-balance',
  MENU_REPORTS_AGENT_COLLECTIONS: 'menu:reports-agent-collections',
  
  // Merchant Debts Report Actions
  REPORTS_EXPORT_MERCHANT_DEBTS: 'reports:export-merchant-debts',
  
  // Agent Debts Report Actions
  REPORTS_EXPORT_AGENT_DEBTS: 'reports:export-agent-debts',
  
  // Reseller Sales Report Actions
  REPORTS_EXPORT_RESELLER_SALES: 'reports:export-reseller-sales',
  
  // Product Sales Report Actions
  REPORTS_EXPORT_PRODUCT_SALES: 'reports:export-product-sales',
  
  // Opening Balance Report Actions
  REPORTS_EXPORT_OPENING_BALANCE: 'reports:export-opening-balance',

  // Agent Collections Report Actions
  REPORTS_EXPORT_AGENT_COLLECTIONS: 'reports:export-agent-collections',

  // ============================================
  // GECOL SECTION (شركة الكهرباء)
  // ============================================
  // Menu Section & Submenus
  MENU_SECTION_GECOL: 'menu:section-gecol',
  MENU_GECOL_AUTH: 'menu:gecol-auth',
  MENU_GECOL_PACKAGES: 'menu:gecol-packages',
  
  // Gecol Auth Config Actions
  GECOL_VIEW_CONFIG: 'gecol:view-config',
  GECOL_CREATE_CONFIG: 'gecol:create-config',
  GECOL_EDIT_CONFIG: 'gecol:edit-config',
  GECOL_LOGIN: 'gecol:login',
  
  // Gecol Packages Actions
  GECOL_VIEW_PACKAGES: 'gecol:view-packages',
  GECOL_EXPORT_PACKAGES: 'gecol:export-packages',
} as const;

// Type for permission keys
export type PermissionKey = typeof FrontendPermissions[keyof typeof FrontendPermissions];

// Helper function to check if a key is a valid permission
export const isValidPermission = (key: string): key is PermissionKey => {
  return Object.values(FrontendPermissions).includes(key as PermissionKey);
};
