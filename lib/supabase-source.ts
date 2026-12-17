import { createClient, SupabaseClient } from "@supabase/supabase-js"

export interface PartBundle {
  folderName: string
  fgr: any
  specList: any[]
  feasRaw: any
  routeResult: any
  cycleTimeResult: any
  quote: any
  balloonedImageUrls: string[]
  originalImageUrls: string[]
}

let client: SupabaseClient | null = null

function db(): SupabaseClient {
  if (client) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error("NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are required")
  }
  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
  return client
}

function num(value: unknown): number | null {
  if (value == null || value === "") return null
  const parsed = typeof value === "number" ? value : Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

async function pages<T>(make: () => any): Promise<T[]> {
  const rows: T[] = []
  for (let from = 0; ; from += 1000) {
    const { data, error } = await make().range(from, from + 999)
    if (error) throw new Error(error.message)
    const batch = (data ?? []) as T[]
    rows.push(...batch)
    if (batch.length < 1000) break
  }
  return rows
}

function publicDrawingUrl(storagePath: string): string {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "")
  const encoded = storagePath.split("/").map(encodeURIComponent).join("/")
  return `${base}/storage/v1/object/public/drawings/${encoded}`
}

function measureValue(row: { value_num: number | null; value_text: string | null }) {
  if (row.value_num != null) return num(row.value_num)
  if (row.value_text === "true") return true
  if (row.value_text === "false") return false
  return row.value_text
}

function rebuildQuote(quote: any, lines: any[], operations: any[]) {
  const weights = {
    raw_bar_dia_mm: num(quote.raw_bar_dia_mm),
    actual_bar_dia_mm: num(quote.actual_bar_dia_mm),
    pcs_per_5m_bar: num(quote.pcs_per_5m_bar),
    gross_weight_kg: num(quote.gross_weight_kg),
    net_weight_kg: num(quote.net_weight_kg),
    scrap_weight_kg: num(quote.scrap_weight_kg),
    gross_weight_g: num(quote.gross_weight_g),
    net_weight_g: num(quote.net_weight_g),
    scrap_weight_g: num(quote.scrap_weight_g),
    net_weight_source: quote.net_weight_source,
  }
  const groupTarget: Record<string, string> = {
    direct_cost: "direct_cost",
    overhead: "overheads_and_surcharges",
    cif: "cif_and_overheads",
    duty: "pricing_and_duties",
    summary: "pricing_summary",
    rate: "pricing_inputs",
  }
  const rebuilt: any = {
    drawing_number: quote.drawing_number,
    part_name: quote.part_name,
    material: quote.material,
    quantity: quote.quantity,
    currency: quote.currency ?? "INR",
    quote_status: quote.quote_status,
    weights,
  }
  for (const [group, target] of Object.entries(groupTarget)) {
    const subset = lines.filter((line) => line.group_code === group)
    if (subset.length === 0) continue
    const block: Record<string, unknown> = {}
    for (const line of subset) {
      block[line.line_code] = line.unit === "text" ? line.basis : num(line.amount)
    }
    rebuilt[target] = block
  }
  const breakdown = lines.filter((line) => line.group_code === "breakdown")
  if (breakdown.length > 0) {
    rebuilt.price_breakdown = breakdown.map((line) => ({
      key: line.line_code,
      label: line.label,
      amount_inr: num(line.amount),
      basis: line.basis,
    }))
  }
  rebuilt.machining_operations = operations
    .slice()
    .sort((a, b) => a.sequence - b.sequence)
    .map((op) => ({
      sequence: op.sequence,
      operation_name: op.operation_name,
      machine_family: op.machine_family,
      cycle_time_sec: num(op.cycle_time_sec),
      hourly_rate_inr: num(op.hourly_rate_inr),
      efficiency: num(op.efficiency),
      cost_per_piece_raw: num(op.cost_per_piece_raw),
      cost_per_piece_inr: num(op.cost_per_piece_inr),
      priced_by: op.priced_by,
    }))
  return rebuilt
}

function partListItem(part: {
  slug: string
  folder_key: string
  drawing_number: string | null
  part_name: string | null
  material: string | null
}) {
  return {
    slug: part.slug,
    folderName: part.folder_key,
    drawingNumber: part.drawing_number || part.folder_key,
    partName: part.part_name || part.folder_key,
    material: part.material ?? null,
  }
}

function oneRow<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

export async function listParts(orgSlug: string) {
  const { data, error } = await db()
    .from("part_catalog")
    .select("slug, folder_key, drawing_number, part_name, material")
    .eq("org_slug", orgSlug)
    .order("drawing_number", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []).map((part) => partListItem(part as {
    slug: string
    folder_key: string
    drawing_number: string | null
    part_name: string | null
    material: string | null
  }))
}

export async function listPartSets(orgSlug: string, slug?: string) {
  let query = db()
    .from("part_sets")
    .select(`
      slug,
      name,
      organizations!inner(slug),
      part_set_members(
        position,
        parts(slug, folder_key, drawing_number, part_name, material)
      )
    `)
    .eq("organizations.slug", orgSlug)
    .order("slug", { ascending: true })
  if (slug) query = query.eq("slug", slug)

  const { data, error } = await query
  if (error) throw new Error(error.message)

  return (data ?? []).map((row) => {
    const members = ((row.part_set_members ?? []) as {
      position: number
      parts: {
        slug: string
        folder_key: string
        drawing_number: string | null
        part_name: string | null
        material: string | null
      } | {
        slug: string
        folder_key: string
        drawing_number: string | null
        part_name: string | null
        material: string | null
      }[] | null
    }[])
      .map((member) => ({ position: member.position, part: oneRow(member.parts) }))
      .filter((member): member is { position: number; part: NonNullable<typeof member.part> } => member.part != null)
      .sort((a, b) => a.position - b.position)
      .map((member) => partListItem(member.part))

    return {
      slug: row.slug as string,
      name: row.name as string,
      members,
    }
  }).filter((set) => set.members.length >= 2)
}

export async function loadPartBundle(orgSlug: string, slug: string): Promise<PartBundle | null> {
  const supabase = db()
  const { data: catalog, error: catalogError } = await supabase
    .from("part_catalog")
    .select("part_id, folder_key, analysis_id, drawing_number, part_name, material, revision")
    .eq("org_slug", orgSlug)
    .eq("slug", slug)
    .maybeSingle()
  if (catalogError) throw new Error(catalogError.message)
  if (!catalog?.analysis_id || !catalog.part_id) return null

  const analysisId = catalog.analysis_id as string
  const partId = catalog.part_id as string

  const [
    analysisResult,
    features,
    relationships,
    datums,
    generalNotes,
    specs,
    sections,
    stockResult,
    routeOps,
    quoteResult,
    clarifications,
    assumptions,
    drawings,
    feasibilityResult,
  ] = await Promise.all([
    supabase.from("analyses").select("*").eq("id", analysisId).single(),
    pages<any>(() => supabase.from("features").select("*").eq("analysis_id", analysisId).order("feature_key")),
    pages<any>(() => supabase.from("feature_relationships").select("*").eq("analysis_id", analysisId)),
    pages<any>(() => supabase.from("datums").select("*").eq("analysis_id", analysisId).order("sort_order")),
    pages<any>(() => supabase.from("part_general_notes").select("*").eq("analysis_id", analysisId).order("sort_order")),
    pages<any>(() => supabase.from("specs").select("*").eq("analysis_id", analysisId).order("sort_order")),
    pages<any>(() => supabase.from("component_sections").select("*, component_parameters(*)").eq("analysis_id", analysisId)),
    supabase.from("stocks").select("*").eq("analysis_id", analysisId).maybeSingle(),
    pages<any>(() => supabase.from("route_operations").select("*").eq("analysis_id", analysisId).order("sequence")),
    supabase.from("quotes").select("*, quote_lines(*), quote_operations(*)").eq("analysis_id", analysisId).maybeSingle(),
    pages<any>(() => supabase.from("clarifications").select("*").eq("analysis_id", analysisId)),
    pages<any>(() => supabase.from("assumptions").select("*").eq("analysis_id", analysisId)),
    pages<any>(() => supabase.from("drawing_files").select("*").eq("part_id", partId).order("page_number")),
    supabase.from("feasibility").select("*").eq("analysis_id", analysisId).maybeSingle(),
  ])

  if (analysisResult.error) throw new Error(analysisResult.error.message)
  const analysis = analysisResult.data

  const featureIds = features.map((feature) => feature.id as string)
  const routeIds = routeOps.map((op) => op.id as string)

  const [geometries, tolerances, gdt, callouts, subOps, links, partRow] = await Promise.all([
    featureIds.length
      ? pages<any>(() => supabase.from("feature_geometry").select("*").in("feature_id", featureIds))
      : Promise.resolve([]),
    featureIds.length
      ? pages<any>(() => supabase.from("feature_tolerances").select("*").in("feature_id", featureIds).order("sort_order"))
      : Promise.resolve([]),
    featureIds.length
      ? pages<any>(() => supabase.from("feature_gdt_controls").select("*").in("feature_id", featureIds).order("sort_order"))
      : Promise.resolve([]),
    featureIds.length
      ? pages<any>(() => supabase.from("feature_callouts").select("*").in("feature_id", featureIds).order("sort_order"))
      : Promise.resolve([]),
    routeIds.length
      ? pages<any>(() => supabase.from("sub_operations").select("*").in("route_operation_id", routeIds).order("sequence"))
      : Promise.resolve([]),
    sections.length
      ? pages<any>(() =>
          supabase
            .from("component_section_features")
            .select("*")
            .in(
              "section_id",
              sections.map((section) => section.id),
            ),
        )
      : Promise.resolve([]),
    supabase.from("parts").select("units").eq("id", partId).maybeSingle(),
  ])

  const subIds = subOps.map((sub) => sub.id as string)
  const [targets, measures] = await Promise.all([
    subIds.length
      ? pages<any>(() => supabase.from("sub_operation_features").select("*").in("sub_operation_id", subIds))
      : Promise.resolve([]),
    subIds.length
      ? pages<any>(() =>
          supabase.from("sub_operation_measures").select("*").in("sub_operation_id", subIds).eq("source", "input"),
        )
      : Promise.resolve([]),
  ])

  const geometryByFeature = new Map(geometries.map((row) => [row.feature_id, row]))
  const groupBy = <T extends { feature_id?: string; sub_operation_id?: string }>(rows: T[], key: "feature_id" | "sub_operation_id") => {
    const map = new Map<string, T[]>()
    for (const row of rows) {
      const id = row[key]
      if (!id) continue
      const list = map.get(id) ?? []
      list.push(row)
      map.set(id, list)
    }
    return map
  }
  const tolsBy = groupBy(tolerances, "feature_id")
  const gdtBy = groupBy(gdt, "feature_id")
  const calloutsBy = groupBy(callouts, "feature_id")
  const targetsBy = groupBy(targets, "sub_operation_id")
  const inputsBy = groupBy(measures, "sub_operation_id")
  const subsByRoute = groupBy(subOps, "route_operation_id" as "sub_operation_id")

  const featureRows = features.map((feature) => {
    const geometry = geometryByFeature.get(feature.id)
    const finish =
      feature.finish_symbol || feature.finish_ra != null || feature.finish_rz != null || feature.finish_notes
        ? {
            finish_symbol: feature.finish_symbol,
            ra_value: num(feature.finish_ra),
            ra_um: num(feature.finish_ra_um),
            rz_value: num(feature.finish_rz),
            removal: feature.finish_removal,
            notes: feature.finish_notes,
          }
        : null
    return {
      feature_id: feature.feature_key,
      feature_type: feature.feature_type,
      name: feature.name,
      description: feature.description,
      instance_count: feature.instance_count,
      access_directions: feature.access_directions ?? [],
      source_views: feature.source_views ?? [],
      geometry: geometry
        ? {
            diameter_mm: num(geometry.diameter_mm),
            inner_diameter_mm: num(geometry.inner_diameter_mm),
            outer_diameter_mm: num(geometry.outer_diameter_mm),
            length_mm: num(geometry.length_mm),
            depth_mm: num(geometry.depth_mm),
            depth_condition: geometry.depth_condition,
            width_mm: num(geometry.width_mm),
            height_mm: num(geometry.height_mm),
            wall_thickness_mm: num(geometry.wall_thickness_mm),
            radius_mm: num(geometry.radius_mm),
            angle_deg: num(geometry.angle_deg),
            taper_ratio: num(geometry.taper_ratio),
            taper_included_angle_deg: num(geometry.taper_included_angle_deg),
            hole_count: geometry.hole_count,
            pcd_mm: num(geometry.pcd_mm),
            thread_class: geometry.thread_class,
            thread_spec: geometry.thread_spec,
            position_description: geometry.position_description,
            axis_direction: geometry.axis_direction,
          }
        : {},
      surface_finish: finish,
      dimensional_tolerances: (tolsBy.get(feature.id) ?? []).map((tol) => ({
        dimension_type: tol.dimension_type,
        nominal_mm: num(tol.nominal_mm),
        nominal_value_mm: num(tol.nominal_mm),
        plus_mm: num(tol.plus_mm),
        minus_mm: num(tol.minus_mm),
        upper_limit_mm: num(tol.upper_limit_mm),
        lower_limit_mm: num(tol.lower_limit_mm),
        angle_deg: num(tol.angle_deg),
        tolerance_class: tol.tolerance_class,
        qualifier: tol.qualifier,
        is_critical: tol.is_critical ?? false,
      })),
      gdt_controls: (gdtBy.get(feature.id) ?? []).map((row) => ({
        gdt_type: row.gdt_type,
        tolerance_value_mm: num(row.tolerance_value_mm),
        material_condition: row.material_condition,
        datum_references: row.datum_references ?? [],
        applied_to: row.applied_to,
      })),
      callout_qualifiers: (calloutsBy.get(feature.id) ?? []).map((row) => ({
        qualifier: row.qualifier,
        dimension_type: row.dimension_type,
        nominal_mm: num(row.nominal_mm),
      })),
    }
  })

  const specList = specs.map((spec) => ({
    spec_id: spec.spec_key,
    callout_id: spec.callout_id,
    section_id: spec.section_id,
    source_view: spec.source_view,
    source_views: spec.source_view ? [spec.source_view] : [],
    feature_id: spec.feature_key,
    feature_name: spec.feature_name,
    feature_type: spec.feature_type,
    spec_type: spec.spec_type,
    dimension_type: spec.dimension_type,
    description: spec.description ?? "",
    nominal_value: spec.nominal_value ?? "",
    nominal_mm: num(spec.nominal_mm),
    angle_deg: num(spec.angle_deg),
    pitch_mm: num(spec.pitch_mm),
    spec_text: spec.spec_text,
    tolerance_or_class: spec.tolerance_or_class,
    qualifier: spec.qualifier,
    instance_count: spec.instance_count,
    raw_text: spec.raw_text,
    has_explicit_tolerance: spec.has_explicit_tolerance,
    is_critical: false,
  }))

  const componentSpecs = sections.map((section) => ({
    section_id: section.section_key,
    component_type: section.component_type,
    spec_title: section.spec_title,
    spec_standard: section.spec_standard,
    extraction_notes: section.extraction_notes,
    parameters: (section.component_parameters ?? [])
      .slice()
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((param: any) => ({
        parameter_key: param.parameter_key,
        parameter_name: param.parameter_name,
        symbol: param.symbol,
        unit: param.unit,
        value_raw: param.value_raw ?? "",
        value_numeric: num(param.value_numeric) ?? undefined,
        plus_tolerance: num(param.plus_tolerance) ?? undefined,
        minus_tolerance: num(param.minus_tolerance) ?? undefined,
        standard_ref: param.standard_ref,
        row_notes: param.row_notes,
      })),
    feature_ids: links.filter((link) => link.section_id === section.id).map((link) => link.feature_key),
  }))

  const stock = stockResult.data
  const operations = routeOps.map((op) => {
    const subs = (subsByRoute.get(op.id) ?? []).slice().sort((a, b) => a.sequence - b.sequence)
    return {
      sequence: op.sequence,
      name: op.name,
      machine_family: op.machine_family,
      setup_note: op.setup_note,
      datum_references: op.datum_references ?? [],
      in_house: op.in_house,
      outside_process: op.outside_process,
      setup_time_sec: num(op.setup_time_sec),
      setup_time_min: num(op.setup_time_min),
      sub_operations: subs.map((sub) => {
        const inputs: Record<string, unknown> = {}
        const inputNotes: Record<string, string> = {}
        for (const measure of inputsBy.get(sub.id) ?? []) {
          const text = typeof measure.value_text === "string" ? measure.value_text : null
          const hasNumber = measure.value_num != null
          if (hasNumber) {
            inputs[measure.measure_key] = measureValue(measure)
            if (text && text !== "true" && text !== "false") inputNotes[measure.measure_key] = text
          } else if (text === "true" || text === "false") {
            inputs[measure.measure_key] = text === "true"
          } else if (text && text.length > 40) {
            // A filled input with no number keeps its explanation under the badge.
            // Existing text-only values are short tokens (at most 23 characters).
            inputs[measure.measure_key] = "not found"
            inputNotes[measure.measure_key] = text
          } else {
            inputs[measure.measure_key] = measureValue(measure)
          }
        }
        if (!inputs.kind && sub.kind) inputs.kind = sub.kind
        return {
          sequence: sub.sequence,
          operation_type: sub.operation_type,
          target_feature_ids: (targetsBy.get(sub.id) ?? []).map((row) => row.feature_key),
          inputs,
          input_notes: inputNotes,
          note: sub.note ?? null,
          _cycle: sub,
        }
      }),
      _cycle: op,
    }
  })

  const routeResult = {
    analysis_id: analysis.pipeline_analysis_id,
    source_feature_graph_id: analysis.source_feature_graph_id,
    quantity: analysis.quantity,
    part_family: analysis.part_family,
    base_geometry: analysis.base_geometry,
    stock: stock
      ? {
          form: stock.form,
          diameter_mm: num(stock.diameter_mm),
          bore_diameter_mm: num(stock.bore_diameter_mm),
          length_mm: num(stock.length_mm),
          width_mm: num(stock.width_mm),
          height_mm: num(stock.height_mm),
          thickness_mm: num(stock.thickness_mm),
          machining_allowance_mm: num(stock.machining_allowance_mm),
        }
      : {},
    operations: operations.map(({ _cycle, sub_operations, ...op }) => ({
      ...op,
      sub_operations: sub_operations.map(({ _cycle: _ignored, ...sub }) => sub),
    })),
    clarifications: clarifications.map((row) => ({
      clarification_id: row.clarification_key,
      question: row.question,
      why_it_matters: row.why_it_matters,
      blocks: row.blocks ?? [],
      suggested_default: row.suggested_default,
      priority: row.priority,
    })),
    assumptions: assumptions.map((row) => ({
      assumption_id: row.assumption_key,
      text: row.body,
      applies_to: row.applies_to ?? [],
      impact: row.impact,
      confidence: num(row.confidence),
    })),
  }

  const cycleTimeResult = {
    analysis_id: analysis.pipeline_analysis_id,
    quantity: analysis.quantity,
    t_cycle_per_part_sec: num(analysis.t_cycle_per_part_sec),
    t_cycle_total_batch_sec: num(analysis.t_cycle_total_batch_sec),
    t_setup_total_batch_sec: num(analysis.t_setup_total_batch_sec),
    warnings: analysis.cycle_warnings ?? [],
    operations: operations.map((op) => ({
      sequence: op.sequence,
      name: op.name,
      machine_family: op.machine_family,
      in_house: op.in_house,
      setup_time_sec: num(op._cycle.setup_time_sec),
      t_setup_per_piece_sec: num(op._cycle.t_setup_per_piece_sec),
      t_handling_sec: num(op._cycle.t_handling_sec),
      t_machining_sec: num(op._cycle.t_machining_sec),
      t_op_total_sec: num(op._cycle.t_op_total_sec),
      sub_op_results: op.sub_operations.map((sub) => ({
        sub_op_seq: sub.sequence,
        operation_type: sub.operation_type,
        t_cut_sec: num(sub._cycle.t_cut_sec),
        t_tool_sec: num(sub._cycle.t_tool_sec),
        t_rapid_sec: num(sub._cycle.t_rapid_sec),
        t_sub_total_sec: num(sub._cycle.t_sub_total_sec),
        warnings: sub._cycle.warnings ?? [],
        trace: {
          Vc: num(sub._cycle.vc_m_min),
          rpm: num(sub._cycle.rpm),
          fn: num(sub._cycle.feed_per_rev_mm),
          feed_mm_min: num(sub._cycle.feed_mm_min),
          doc: num(sub._cycle.depth_per_pass_mm),
          passes: sub._cycle.passes,
        },
      })),
    })),
  }

  const fgr = {
    analysis_id: analysis.pipeline_analysis_id,
    part: {
      drawing_number: catalog.drawing_number,
      name: catalog.part_name,
      revision: catalog.revision,
      material: catalog.material,
      quantity: analysis.quantity,
      units: partRow.data?.units ?? null,
      title_block_notes: [],
      confidence: null,
    },
    feature_graph: {
      part_envelope: {
        length_mm: num(analysis.envelope_length_mm),
        width_mm: num(analysis.envelope_width_mm),
        height_mm: num(analysis.envelope_height_mm),
        max_diameter_mm: num(analysis.envelope_max_diameter_mm),
        estimated_volume_cm3: num(analysis.envelope_volume_cm3),
        estimated_weight_kg: num(analysis.envelope_weight_kg),
        envelope_shape: analysis.envelope_shape,
      },
      coordinate_system: {
        primary_axis: analysis.axis_primary,
        orientation_notes: analysis.axis_orientation_notes,
        datum_origin: analysis.axis_datum_origin,
      },
      features: featureRows,
      part_level_specs: {
        general_tolerance_standard: analysis.general_tolerance_standard,
        general_notes: generalNotes.map((note) => ({
          note_text: note.note_text,
          category: note.category,
        })),
      },
      relationships: relationships.map((row) => ({
        relationship_id: row.relationship_key,
        from_feature_id: row.from_feature_key,
        to_feature_id: row.to_feature_key,
        relationship_type: row.relationship_type,
        detail: row.detail,
      })),
    },
    component_specs: componentSpecs,
    clarifications: routeResult.clarifications,
    assumptions: routeResult.assumptions,
  }

  const feas = feasibilityResult.data
  const feasRaw = feas
    ? {
        analysis_id: analysis.pipeline_analysis_id,
        material: catalog.material,
        heat_treatment: null,
        feasibility: {
          can_proceed: feas.can_proceed,
          status: feas.status,
          risk_level: feas.risk_level,
          blockers: feas.blockers ?? [],
          risks: [],
          material_machinable: feas.material_machinable,
          tolerances_achievable: feas.tolerances_achievable,
          machines_available: feas.machines_available,
          part_fits_envelopes: feas.part_fits_envelopes,
          assessment_notes: feas.assessment_notes,
        },
      }
    : null

  const quote = quoteResult.data
    ? rebuildQuote(quoteResult.data, quoteResult.data.quote_lines ?? [], quoteResult.data.quote_operations ?? [])
    : null

  const originals = drawings
    .filter((file) => file.role === "original")
    .sort((a, b) => a.page_number - b.page_number)
    .map((file) => publicDrawingUrl(file.storage_path))
  const ballooned = drawings
    .filter((file) => file.role === "ballooned")
    .sort((a, b) => a.page_number - b.page_number)
    .map((file) => publicDrawingUrl(file.storage_path))

  return {
    folderName: catalog.folder_key as string,
    fgr,
    specList,
    feasRaw,
    routeResult,
    cycleTimeResult,
    quote,
    originalImageUrls: originals.length > 0 ? originals : ballooned,
    balloonedImageUrls: ballooned.length > 0 ? ballooned : originals,
  }
}
