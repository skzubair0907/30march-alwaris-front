export type Vessel = {
  id: string;
  code: number | null;
  vesselCode: string;
  vesselName: string;
  imoCode: string;
  createdAt: string;
  updatedAt: string;
};

export type VesselListQuery = {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: "createdAt" | "vesselName" | "code";
  sortDir?: "asc" | "desc";
};

export type VesselListResult = {
  items: Vessel[];
  meta: {
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
    page: number;
    limit: number;
  };
};
