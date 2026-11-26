import { create } from 'zustand';
import {
  WorkerProfile,
  HouseholdNode,
  CollectionHistoryItem,
  DailyAttendanceDay,
  WardSectorTelemetry,
  OfflineProofPayload,
} from '../types';

interface MunicipalState {
  // Auth & Session
  isAuthenticated: boolean;
  worker: WorkerProfile;
  rememberDevice: boolean;

  // Ward & Municipal Telemetry
  telemetry: WardSectorTelemetry;
  attendanceStreak: DailyAttendanceDay[];

  // Household Nodes (City Grid)
  households: HouseholdNode[];
  activeHouseholdId: string;

  // Historical Ledger
  collectionHistory: CollectionHistoryItem[];

  // Offline Proof Queue
  offlineQueue: OfflineProofPayload[];

  // Hardware Simulation States
  isTorchOn: boolean;
  isScanning: boolean;

  // Actions
  loginWorker: (userId: string, pin: string, remember: boolean) => Promise<boolean>;
  logoutWorker: () => void;
  toggleTorch: () => void;
  setActiveHousehold: (id: string) => void;
  submitCollectionProof: (
    householdId: string,
    action: 'COLLECT' | 'ABSENT',
    bags: number,
    photoUri?: string
  ) => Promise<boolean>;
}

// Initial Mock Households
const INITIAL_HOUSEHOLDS: HouseholdNode[] = [
  {
    id: 'house-18',
    uid: 'H32D23A',
    houseNumber: 'House no. 18',
    regNumber: '#AMR-REG-98',
    residentName: 'Flkha Hingh',
    address: '52/16 Type-C, Ainavoulu residency, Amaravati, AP',
    zone: 'Thulluru',
    centreName: 'Mandadam-South',
    centreCode: 'MS-04',
    avgWasteKg: 3.0,
    complianceRate: 95,
    status: 'PENDING',
    coordinates: { lat: 16.5162, lng: 80.5186 },
    geofenceAccuracyMeters: 1.8,
  },
  {
    id: 'house-14',
    uid: 'U28aD38',
    houseNumber: 'Villa 14',
    regNumber: '#AMR-REG-94',
    residentName: 'Abhinav Jain',
    address: '14 Green Meadows, Thulluru, Amaravati, AP',
    zone: 'Thulluru',
    centreName: 'Mandadam-South',
    centreCode: 'MS-04',
    avgWasteKg: 2.5,
    complianceRate: 98,
    status: 'COLLECTED',
    coordinates: { lat: 16.5168, lng: 80.5192 },
    geofenceAccuracyMeters: 1.5,
    collectedAt: '08:19 am',
    bagsCollected: 2,
  },
  {
    id: 'house-4b',
    uid: 'U28aD29',
    houseNumber: 'Flat 4B',
    regNumber: '#AMR-REG-89',
    residentName: 'Siddhant Tomar',
    address: 'Skyline Heights, Sector 4, Amaravati, AP',
    zone: 'Thulluru',
    centreName: 'Mandadam-South',
    centreCode: 'MS-04',
    avgWasteKg: 1.8,
    complianceRate: 80,
    status: 'ABSENT',
    coordinates: { lat: 16.5174, lng: 80.5178 },
    geofenceAccuracyMeters: 2.1,
    collectedAt: '08:12 am',
    bagsCollected: 0,
  },
  {
    id: 'house-c12',
    uid: 'U28aD36',
    houseNumber: 'Block C-12',
    regNumber: '#AMR-REG-96',
    residentName: 'Ashutosh',
    address: 'Govt Quarters, Block C, Amaravati, AP',
    zone: 'Thulluru',
    centreName: 'Mandadam-South',
    centreCode: 'MS-04',
    avgWasteKg: 3.2,
    complianceRate: 92,
    status: 'COLLECTED',
    coordinates: { lat: 16.5159, lng: 80.5181 },
    geofenceAccuracyMeters: 1.9,
    collectedAt: '08:04 am',
    bagsCollected: 3,
  },
  {
    id: 'house-g2',
    uid: 'U28aD11',
    houseNumber: 'Gate 2',
    regNumber: '#AMR-REG-71',
    residentName: 'Rajesh Sharma',
    address: 'North Enclave Gate 2, Amaravati, AP',
    zone: 'Thulluru',
    centreName: 'Mandadam-South',
    centreCode: 'MS-04',
    avgWasteKg: 2.0,
    complianceRate: 90,
    status: 'COLLECTED',
    coordinates: { lat: 16.5151, lng: 80.5172 },
    geofenceAccuracyMeters: 1.6,
    collectedAt: '07:51 am',
    bagsCollected: 1,
  },
];

// Initial Attendance Grid (September 2026, 28 Days)
const INITIAL_ATTENDANCE: DailyAttendanceDay[] = [
  // Row 1
  { day: 1, status: 'PRESENT' },
  { day: 2, status: 'PRESENT' },
  { day: 3, status: 'PRESENT' },
  { day: 4, status: 'ABSENT' },
  { day: 5, status: 'PRESENT' },
  { day: 6, status: 'PRESENT' },
  { day: 7, status: 'OFF_DUTY' },
  // Row 2
  { day: 8, status: 'PRESENT' },
  { day: 9, status: 'PRESENT' },
  { day: 10, status: 'PRESENT' },
  { day: 11, status: 'PRESENT' },
  { day: 12, status: 'ABSENT' },
  { day: 13, status: 'PRESENT' },
  { day: 14, status: 'OFF_DUTY' },
  // Row 3
  { day: 15, status: 'PRESENT' },
  { day: 16, status: 'PRESENT' },
  { day: 17, status: 'PRESENT' },
  { day: 18, status: 'PRESENT' },
  { day: 19, status: 'PRESENT' },
  { day: 20, status: 'ABSENT' },
  { day: 21, status: 'OFF_DUTY' },
  // Row 4
  { day: 22, status: 'PRESENT' },
  { day: 23, status: 'PRESENT' },
  { day: 24, status: 'PRESENT' },
  { day: 25, status: 'PRESENT', isToday: true },
  { day: 26, status: 'OFF_DUTY' },
  { day: 27, status: 'OFF_DUTY' },
  { day: 28, status: 'OFF_DUTY' },
];

export const useMunicipalStore = create<MunicipalState>((set, get) => ({
  isAuthenticated: true, // Default to true so worker can access direct screens or test flow
  rememberDevice: true,
  worker: {
    id: 'W-8842',
    code: '#SO-8842',
    name: 'Flkha Hingh',
    permitNumber: 'U-PH-8842',
    sector: 'Sector 4',
    ward: 'Ward 28',
    division: 'Div-C',
    dutyState: 'Active Ground Unit',
    assignedQuota: 44,
  },

  telemetry: {
    division: 'Div-C',
    ward: 'Ward 28',
    sector: 'Sector 4 Municipal Cluster',
    totalHouses: 44,
    verifiedCount: 21,
    collectedCount: 18,
    absentCount: 3,
    pendingCount: 23,
    coveragePercentage: 47.7,
    monthlyAttendanceScore: 85,
    totalPickupsMonth: 627,
    pickupHistory: [
      { dateLabel: '25th September (Today)', count: 134, isToday: true },
      { dateLabel: '24th September', count: 132 },
      { dateLabel: '23rd September', count: 121 },
    ],
  },

  attendanceStreak: INITIAL_ATTENDANCE,
  households: INITIAL_HOUSEHOLDS,
  activeHouseholdId: 'house-18',

  collectionHistory: [
    {
      id: 'hist-1',
      householdUid: 'U28aD38',
      residentName: 'Abhinav Jain',
      locationDetails: 'ID: U28aD38 • Villa 14',
      status: 'COLLECTED',
      time: '08:19 am',
      bags: 2,
      timestamp: '2026-09-25T08:19:00+05:30',
    },
    {
      id: 'hist-2',
      householdUid: 'U28aD29',
      residentName: 'Siddhant Tomar',
      locationDetails: 'ID: U28aD29 • Flat 4B',
      status: 'ABSENT',
      time: '08:12 am',
      bags: 0,
      timestamp: '2026-09-25T08:12:00+05:30',
    },
    {
      id: 'hist-3',
      householdUid: 'U28aD36',
      residentName: 'Ashutosh',
      locationDetails: 'ID: U28aD36 • Block C-12',
      status: 'COLLECTED',
      time: '08:04 am',
      bags: 3,
      timestamp: '2026-09-25T08:04:00+05:30',
    },
    {
      id: 'hist-4',
      householdUid: 'U28aD11',
      residentName: 'Rajesh Sharma',
      locationDetails: 'ID: U28aD11 • Gate 2',
      status: 'COLLECTED',
      time: '07:51 am',
      bags: 1,
      timestamp: '2026-09-25T07:51:00+05:30',
    },
  ],

  offlineQueue: [],
  isTorchOn: false,
  isScanning: false,

  loginWorker: async (userId: string, _pin: string, remember: boolean) => {
    // Simulate API authorization latency
    await new Promise((resolve) => setTimeout(resolve, 800));
    set({
      isAuthenticated: true,
      rememberDevice: remember,
      worker: {
        ...get().worker,
        permitNumber: userId || 'U-PH-8842',
        dutyState: 'Active Ground Unit',
      },
    });
    return true;
  },

  logoutWorker: () => {
    set({ isAuthenticated: false });
  },

  toggleTorch: () => {
    set((state) => ({ isTorchOn: !state.isTorchOn }));
  },

  setActiveHousehold: (id: string) => {
    set({ activeHouseholdId: id });
  },

  submitCollectionProof: async (householdId, action, bags, photoUri) => {
    // Simulate edge geotag upload delay
    await new Promise((resolve) => setTimeout(resolve, 700));

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }).toLowerCase();
    const currentHouse = get().households.find((h) => h.id === householdId) || get().households[0];

    // Update household node
    const updatedHouseholds = get().households.map((h) => {
      if (h.id === householdId || h.id === currentHouse.id) {
        return {
          ...h,
          status: action === 'COLLECT' ? ('COLLECTED' as const) : ('ABSENT' as const),
          bagsCollected: action === 'COLLECT' ? bags : 0,
          collectedAt: timeStr,
          proofPhotoUri: photoUri,
        };
      }
      return h;
    });

    // Create new history entry
    const newHistoryItem: CollectionHistoryItem = {
      id: `hist-${Date.now()}`,
      householdUid: currentHouse.uid,
      residentName: currentHouse.residentName,
      locationDetails: `ID: ${currentHouse.uid} • ${currentHouse.houseNumber}`,
      status: action === 'COLLECT' ? 'COLLECTED' : 'ABSENT',
      time: timeStr,
      bags: action === 'COLLECT' ? bags : 0,
      timestamp: now.toISOString(),
    };

    // Recalculate metrics
    const newCollected = get().telemetry.collectedCount + (action === 'COLLECT' ? 1 : 0);
    const newAbsent = get().telemetry.absentCount + (action === 'ABSENT' ? 1 : 0);
    const newVerified = get().telemetry.verifiedCount + 1;
    const newPending = Math.max(0, get().telemetry.totalHouses - newVerified);
    const newCoverage = Number(((newVerified / get().telemetry.totalHouses) * 100).toFixed(1));

    // Update state
    set((state) => ({
      households: updatedHouseholds,
      collectionHistory: [newHistoryItem, ...state.collectionHistory],
      telemetry: {
        ...state.telemetry,
        verifiedCount: newVerified,
        collectedCount: newCollected,
        absentCount: newAbsent,
        pendingCount: newPending,
        coveragePercentage: newCoverage,
        totalPickupsMonth: state.telemetry.totalPickupsMonth + 1,
        pickupHistory: state.telemetry.pickupHistory.map((item, idx) =>
          idx === 0 ? { ...item, count: item.count + 1 } : item
        ),
      },
      offlineQueue: [
        {
          id: `proof-${Date.now()}`,
          householdUid: currentHouse.uid,
          workerId: state.worker.id,
          action,
          bags,
          timestamp: now.toISOString(),
          coordinates: currentHouse.coordinates,
          photoUri,
          syncStatus: 'SYNCED',
        },
        ...state.offlineQueue,
      ],
    }));

    return true;
  },
}));
