import { Channel, DataType, ProductBOM, SalesData, UserRole } from './types';

export const USERS = [
  { username: 'admin', password: 'admin123', role: UserRole.ADMIN, displayName: 'Quản trị viên' },
  { username: 'ecom', password: 'ecom123', role: UserRole.ECOM, displayName: 'Bộ phận Ecom' },
  { username: 'mt', password: 'mt123', role: UserRole.MT, displayName: 'Bộ phận MT' },
  { username: 'kehoach', password: 'kehoach123', role: UserRole.PLANNING, displayName: 'Phòng Kế hoạch' },
];

export const INITIAL_BOM: ProductBOM[] = [];

export const MOCK_DATA: SalesData[] = [];
