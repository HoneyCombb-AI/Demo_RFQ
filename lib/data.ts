// lib/data.ts

// ============================================================
// TYPE DEFINITIONS — Feature Graph
// ============================================================

export interface Evidence {
  page_index: number | null;
  image_name: string;
  visual_location: string;
  cited_text: string | null;
  evidence_type: string;
  confidence: number;
}

export interface PartEnvelope {
  length_mm: number;
  width_mm: number;
  height_mm: number;
  max_diameter_mm: number | null;
  estimated_volume_cm3: number | null;
  estimated_weight_kg: number | null;
  envelope_shape: string;
}

export interface CoordinateSystem {
  primary_axis: string;
  orientation_notes: string;
  datum_origin: string;
}

export interface FeatureGeometry {
  diameter_mm: number | null;
  inner_diameter_mm: number | null;
  outer_diameter_mm: number | null;
  length_mm: number | null;
  depth_mm: number | null;
  depth_condition: string | null;
  width_mm: number | null;
  height_mm: number | null;
  taper_ratio: number | null;
  taper_included_angle_deg: number | null;
  radius_mm: number | null;
  angle_deg: number | null;
  pitch_mm: number | null;
  thread_class: string | null;
  hole_count: number | null;
  pcd_mm: number | null;
  profile_length_mm: number | null;
  area_mm2: number | null;
  wall_thickness_mm: number | null;
  position_description: string | null;
  axis_direction: string | null;
}

export interface SurfaceFinish {
  ra_value: number | null;
  finish_symbol: string;
  notes: string;
}

export interface DimensionalTolerance {
  dimension_type: string;
  nominal_value_mm: number;
  nominal_mm?: number;
  upper_limit_mm?: number;
  lower_limit_mm?: number;
  qualifier?: string;
  plus_mm: number | null;
  minus_mm: number | null;
  tolerance_class: string | null;
  is_critical: boolean;
}

export interface GdtControl {
  gdt_type: string;
  tolerance_value_mm: number;
  material_condition: string | null;
  datum_references: string[];
  applied_to: string;
  confidence: number;
}

export interface Feature {
  feature_id: string;
  feature_type: string;
  name: string;
  description: string;
  geometry: FeatureGeometry;
  surface_finish: SurfaceFinish | null;
  material_condition: string | null;
  access_directions: string[];
  estimated_material_removal: number | null;
  dimensional_tolerances: DimensionalTolerance[];
  gdt_controls: GdtControl[];
  source_views: string[];
  confidence: number;
}

export interface PartInfo {
  name: string;
  drawing_number: string;
  revision: string | null;
  material: string | null;
  quantity: number | null;
  units: string;
  title_block_notes: string[];
  confidence: number | null;
}

export interface FeatureGraphData {
  analysis_id: string;
  source: {
    file: string;
    page_count: number;
    prepared_images: Array<{
      page_index: number;
      image_path: string;
      image_name: string;
      width_px: number;
      height_px: number;
    }>;
  };
  part: PartInfo;
  feature_graph: {
    part_envelope: PartEnvelope;
    coordinate_system: CoordinateSystem;
    features: Feature[];
    part_level_specs?: {
      general_tolerance_standard: string | null;
      general_notes: Array<{
        note_text: string;
        category: string;
      }>;
    };
  };
}

// ============================================================
// TYPE DEFINITIONS — Spec List
// ============================================================

export interface SpecItem {
  spec_id: string;
  feature_id: string;
  feature_name: string;
  spec_type: string;
  description: string;
  nominal_value: string;
  tolerance_or_class: string | null;
  is_critical: boolean;
  source_views: string[];
}

// ============================================================
// TYPE DEFINITIONS — Feasibility Result
// ============================================================

export interface FeasibilityRisk {
  risk_type: string;
  description: string;
  mitigation: string;
  affected_feature_ids: string[];
}

export interface SpecAssessment {
  feature_id: string;
  feature_name: string;
  spec_category: string;
  spec_description: string;
  nominal_value: string;
  tolerance_or_requirement: string;
  verdict: string;
  reasoning: string;
  risk_description: string | null;
  mitigation: string | null;
  required_process: string;
  shop_capability_reference: string;
}

export interface FeatureAssessment {
  feature_id: string;
  feature_name: string;
  feature_type: string;
  overall_verdict: string;
  spec_assessments: SpecAssessment[];
  notes: string;
}

export interface Clarification {
  clarification_id: string;
  question: string;
  why_it_matters: string;
  blocks: string[];
  suggested_default: string | null;
  priority: string;
}

export interface Assumption {
  assumption_id: string;
  text: string;
  applies_to: string[];
  impact: string;
  confidence: number;
}

export interface FeasibilityData {
  analysis_id: string;
  source_feature_graph_id: string;
  feasibility: {
    can_proceed: boolean;
    status: string;
    risk_level: string;
    blockers: string[];
    risks: FeasibilityRisk[];
    outside_processes_needed?: { process: string; reason: string; sequence_position: string; estimated_lead_time_days: number | null }[];
    material_machinable?: boolean;
    tolerances_achievable?: boolean;
    machines_available?: boolean;
    part_fits_envelopes?: boolean;
    assessment_notes?: string;
  };
  spec_assessments?: Array<SpecAssessment & { spec_id?: string; spec_type?: string; tolerance_or_requirement?: string }>;
  feature_assessments?: FeatureAssessment[];
  clarifications?: Clarification[];
  assumptions?: Assumption[];
  reasoning_summary?: string;
}

// ============================================================
// TYPE DEFINITIONS — Deconstructed Route
// ============================================================

export interface StockStartingDimensions {
  diameter_mm: number | null;
  bore_diameter_mm: number | null;
  length_mm: number | null;
  width_mm: number | null;
  height_mm: number | null;
  thickness_mm: number | null;
  notes: string | null;
}

export interface StockInfo {
  form: string | null;
  material: string | null;
  starting_dimensions: StockStartingDimensions;
  machining_allowance_mm: number | null;
  why: string | null;
  confidence: number | null;
}

export interface Workholding {
  method: string;
  grip_description: string;
  special_fixture_required: boolean;
  fixture_notes: string | null;
}

export interface DeconstructedFormulaInputs {
  process_type: string;
  start_diameter_mm: number | null;
  finish_diameter_mm: number | null;
  cut_length_mm: number | null;
  depth_of_cut_mm: number | null;
  number_of_passes: number | null;
  hole_diameter_mm: number | null;
  hole_depth_mm: number | null;
  hole_count: number | null;
  thread_pitch_mm: number | null;
  profile_length_mm: number | null;
  milling_width_mm: number | null;
  milling_length_mm: number | null;
  axial_depth_mm: number | null;
  material_machinability: string | null;
  tolerance_class: string | null;
  [key: string]: string | number | boolean | null | undefined;
}

export interface DeconstructedSubOp {
  sub_op_id: string;
  sequence: number;
  operation_type: string;
  operation_name: string;
  target_feature_ids: string[];
  reason: string;
  formula_hint: string;
  formula_inputs: DeconstructedFormulaInputs;
}

export interface DeconstructedSetup {
  setup_id: string;
  sequence: number;
  setup_name: string;
  machine_family: string;
  machine_reason: string;
  workholding: Workholding;
  datum_references: string[];
  stock_state_before: string;
  stock_state_after: string;
  access_directions: string[];
  sub_operations: DeconstructedSubOp[];
}

export interface DeconstructedRouteData {
  analysis_id: string;
  source_feature_graph_id: string;
  stock: StockInfo;
  route: {
    route_name: string;
    route_reason: string;
    part_family: string;
    base_geometry: string;
    total_setups: number;
    total_sub_operations: number;
    setups: DeconstructedSetup[];
  };
  clarifications: Clarification[];
  assumptions: Assumption[];
  confidence: {
    overall: number;
    feasibility: number;
    stock_selection: number;
    route_planning: number;
    formula_inputs: number;
  } | null;
}

// ============================================================
// TYPE DEFINITIONS — Computed Route
// ============================================================

export interface CuttingParameters {
  cutting_speed_m_min: number | null;
  rpm: number | null;
  rpm_capped: boolean;
  feed_per_rev_mm: number | null;
  feed_per_tooth_mm: number | null;
  feed_rate_mm_min: number | null;
  flute_count: number | null;
  tool_diameter_mm: number | null;
  step_over_mm: number | null;
  depth_per_pass_mm: number | null;
  number_of_passes: number | null;
  reversal_factor: number | null;
}

export interface CycleTime {
  cutting_time_min: number;
  non_cutting_time_min: number;
  total_time_min: number;
  formula_family: string;
  cutting_parameters: CuttingParameters;
  calculation_notes: string[];
  confidence: string | null;
  warnings: string[];
}

export interface ComputedFormulaInputs {
  process_type: string;
  [key: string]: string | number | boolean | null | undefined;
}

export interface ComputedSubOp {
  sub_op_id: string;
  sequence: number;
  operation_type: string;
  operation_name: string;
  formula_hint: string;
  target_feature_ids: string[];
  formula_inputs_used: ComputedFormulaInputs;
  input_notes?: Record<string, string>;
  cycle_time: CycleTime;
  skipped: boolean;
  skip_reason: string | null;
}

export interface TimeSummary {
  setup_time_min: number;
  handling_time_min: number;
  total_cutting_time_min: number;
  total_non_cutting_time_min: number;
  total_machining_time_min: number;
  sub_operation_count: number;
  outside_process: boolean;
}

export interface ComputedSetup {
  setup_id: string;
  sequence: number;
  setup_name: string;
  machine_family: string;
  in_house: boolean;
  outside_process: boolean;
  sub_operations: ComputedSubOp[];
  time_summary: TimeSummary;
}

export interface TotalSummary {
  total_setups: number;
  total_sub_operations: number;
  total_setup_time_min: number;
  total_handling_time_min: number;
  total_cutting_time_min: number;
  total_non_cutting_time_min: number;
  total_pure_machining_time_min: number;
  total_machining_time_min: number;
  total_time_min: number;
  outside_process_count: number;
  confidence: string | null;
}

export interface ComputedRouteData {
  analysis_id: string;
  shop_profile_basis: {
    profile_path: string;
    profile_name: string;
    material_machinability_key: string;
    notes: string[];
  };
  part_family: string;
  base_geometry: string;
  material: string;
  setups: ComputedSetup[];
  total_summary: TotalSummary;
  global_warnings: string[];
  global_assumptions: string[];
}

// ============================================================
// TYPE DEFINITIONS — Excel Quote (jtt format)
// ============================================================

export interface QuoteStock {
  form: string;
  bar_diameter_mm: number;
  item_length_mm: number;
  gross_weight_kg: number;
  net_weight_kg: number;
  net_weight_for_ht_kg: number;
  scrap_weight_kg: number;
  bar_route_blank_cost_inr: number;
}

export interface OperationCost {
  operation: string;
  cycle_time_sec: number;
  cost_inr: number;
  hourly_rate_inr: number;
}

export interface CostSummaryData {
  bar_route_blank_cost_inr: number;
  total_machining_cost_inr: number;
  heat_treatment?: {
    total_heat_treatment_cost_inr: number;
    [key: string]: number;
  };
  heat_treatment_cost_inr?: number;
  total_cost_inr: number;
  profit_and_overhead_inr: number;
  tool_cost_inr: number;
  rejection_cost_inr: number;
  inspection_cost_inr: number;
  cleaning_cost_inr: number;
  scrap_recovery_inr: number;
  packaging_cost_inr: number;
  fob_cost_inr: number;
  ex_works_price_per_piece_inr: number;
  price_in_euro: number;
}

export interface ExcelQuoteData {
  analysis_id: string;
  part_name: string;
  material: string;
  quantity: number;
  currency: string;
  stock: QuoteStock;
  cycle_times: Record<string, Record<string, number>>;
  operations_cost_breakdown: OperationCost[];
  cost_summary: CostSummaryData;
}

// ============================================================
// TYPE DEFINITIONS — Setup Quote (alt format)
// ============================================================

export interface SetupQuoteMaterialCost {
  material_key: string;
  material_description: string;
  stock_form: string;
  stock_dimensions: Record<string, number | string>;
  volume_cm3: number;
  weight_kg: number;
  price_per_kg_inr: number;
  material_cost_per_piece_inr: number;
  notes: string[];
}

export interface SetupCostItem {
  setup_id: string;
  setup_name: string;
  machine_family: string;
  hourly_rate_inr: number;
  setup_time_min: number;
  machining_time_per_piece_min: number;
  setup_cost_inr: number;
  machining_cost_per_piece_inr: number;
  total_cost_per_piece_inr: number;
  outside_process: boolean;
  outside_cost_per_piece_inr: number;
}

export interface SetupQuoteSummary {
  quantity: number;
  currency: string;
  material_cost_per_piece_inr: number;
  machining_cost_per_piece_inr: number;
  setup_cost_total_inr: number;
  setup_cost_per_piece_inr: number;
  outside_process_cost_per_piece_inr: number;
  tool_cost_per_piece_inr: number;
  rejection_cost_per_piece_inr: number;
  subtotal_per_piece_inr: number;
  overhead_percent: number;
  overhead_per_piece_inr: number;
  margin_percent: number;
  margin_per_piece_inr: number;
  final_price_per_piece_inr: number;
  batch_total_inr: number;
}

export interface SetupQuoteData {
  analysis_id: string;
  part_name: string;
  material: string;
  quantity: number;
  currency: string;
  material_cost: SetupQuoteMaterialCost;
  setup_costs: SetupCostItem[];
  summary: SetupQuoteSummary;
  warnings: string[];
  assumptions: string[];
}

// ============================================================
// TYPE DEFINITIONS — OBSC Quote (obsc format)
// ============================================================

export interface ObscQuoteWeights {
  raw_bar_dia_mm: number;
  actual_bar_dia_mm: number;
  gross_weight_kg: number;
  net_weight_kg: number;
  scrap_weight_kg: number;
}

export interface ObscDirectCost {
  material_cost_inr: number;
  material_rate_per_kg_inr: number;
  machining_cost_inr: number;
  direct_base_inr: number;
}

export interface ObscCifAndOverheads {
  packaging_charges_inr: number;
  overhead_25_pct_inr: number;
  logistics_cost_inr: number;
  total_cif_inr: number;
  scrap_recovery_credit_inr: number;
  total_cost_per_pc_inr: number;
}

export interface ObscPricingAndDuties {
  profit_10_pct_inr: number;
  actual_cost_inr: number;
  icc_and_rejection_inr: number;
  custom_duty_3_5_pct_inr: number;
  warehouse_cost_4_pct_inr: number;
  final_landed_price_inr: number;
}

export interface ObscMachiningOp {
  sequence: number;
  operation_name: string;
  machine_family: string;
  cycle_time_sec: number;
  hourly_rate_inr: number;
  efficiency: number;
  cost_per_piece_inr: number;
  cost_per_piece_raw: number;
}

export interface ObscQuoteData {
  drawing_number: string;
  part_name: string;
  material: string;
  quantity: number;
  weights: ObscQuoteWeights;
  direct_cost: ObscDirectCost;
  cif_and_overheads: ObscCifAndOverheads;
  pricing_and_duties: ObscPricingAndDuties;
  machining_operations: ObscMachiningOp[];
}

// ============================================================
// TYPE DEFINITIONS — JTT Quote (new jtt format)
// ============================================================

export interface JttQuoteWeights {
  raw_bar_dia_mm: number;
  actual_bar_dia_mm: number;
  pcs_per_5m_bar?: number;
  gross_weight_kg: number;
  net_weight_kg: number;
  scrap_weight_kg: number;
}

export interface JttDirectCost {
  material_cost_inr: number;
  machining_cost_inr: number;
  heat_treatment_cost_inr?: number;
  direct_cost_subtotal_inr: number;
}

export interface JttOverheadsAndSurcharges {
  factory_overhead_margin_inr?: number;
  tooling_inr: number;
  rejection_inr: number;
  inspection_inr: number;
  cleaning_inr: number;
  scrap_recovery_credit_inr: number;
  export_packaging_inr?: number;
  fob_freight_inr?: number;
  packaging_and_fob_inr: number;
}

export interface JttPricingSummary {
  subtotal_before_margin_inr: number;
  overhead_and_margin_inr: number;
  final_ex_works_price_inr: number;
}

export interface JttQuoteData {
  drawing_number: string;
  part_name: string;
  material: string;
  quantity: number;
  weights: JttQuoteWeights;
  direct_cost: JttDirectCost;
  overheads_and_surcharges: JttOverheadsAndSurcharges;
  pricing_summary: JttPricingSummary;
  machining_operations: ObscMachiningOp[];
}

// ============================================================
// TYPE DEFINITIONS — Component Specifications (Gear Parameters)
// ============================================================

export interface ComponentSpecParameter {
  parameter_name: string;
  symbol?: string;
  unit?: string;
  value_raw: string;
  value_numeric?: number;
  plus_tolerance?: number;
  minus_tolerance?: number;
  standard_ref?: string;
  row_notes?: string;
}

export interface ComponentSpecData {
  section_id: string;
  component_type: string;
  spec_title: string;
  parameters: ComponentSpecParameter[];
  extraction_notes?: string;
}

// ============================================================
// UNIFIED REPORT DATA
// ============================================================

export interface PartLevelSpec {
  label: string;
  value: string;
  detail?: string;
}

export interface ReportData {
  slug: string;
  folderName: string;
  orgSlug: string;
  featureGraph: FeatureGraphData;
  specList: SpecItem[];
  componentSpec: ComponentSpecData | null;
  componentSpecs?: ComponentSpecData[] | null;
  feasibility: FeasibilityData;
  deconstructedRoute: DeconstructedRouteData;
  computedRoute: ComputedRouteData;
  quote: any;
  partLevelSpecs: PartLevelSpec[];
  balloonedImageUrls: string[];
  originalImageUrls: string[];
}

export interface PartListItem {
  slug: string;
  folderName: string;
  drawingNumber: string;
  partName: string;
  material: string | null;
}

export interface PartSetListItem {
  slug: string;
  name: string;
  members: PartListItem[];
}

export type CatalogEntry =
  | { kind: "part"; part: PartListItem }
  | { kind: "set"; set: PartSetListItem };

// ============================================================
// HELPER UTILITIES
// ============================================================

/** Format a tolerance from plus/minus values */
export function formatTolerance(
  plus: number | null,
  minus: number | null,
): string {
  if (plus === null && minus === null) return "-";
  const p = plus !== null ? (plus >= 0 ? `+${plus}` : `${plus}`) : "+0";
  const m = minus !== null ? `${minus}` : "-0";
  return `${p} / ${m}`;
}

/** Format a dimension type slug into a readable label */
export function formatDimensionType(dimType: string): string {
  return dimType
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

/** Format time in minutes to display string */
export function formatTime(minutes: number): string {
  return `${minutes.toFixed(2)} min`;
}

/** Format currency (INR) */
export function formatCurrency(
  value: number | null | undefined,
  currency: string = "INR",
): string {
  if (value == null) return "—";
  const symbol = currency === "INR" ? "₹" : currency === "EUR" ? "€" : "$";
  return `${symbol}${value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Get the machine family display label */
export function formatMachineFamily(family: string | null | undefined): string {
  if (!family) return "—";
  return family.replace(/_/g, " ").toUpperCase();
}


// ============================================================

