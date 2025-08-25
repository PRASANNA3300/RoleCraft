export interface Section {
  id: number;
  name: string;
  description: string;
  route: string;
  icon: string;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  createdBy: number;
  updatedBy?: number;
  createdByName: string;
  updatedByName?: string;
  menuId?: number;
}

export interface CreateSectionDto {
  name: string;
  description: string;
  route: string;
  icon: string;
  order: number;
}

export interface UpdateSectionDto {
  name: string;
  description: string;
  route: string;
  icon: string;
  order: number;
  isActive: boolean;
}
