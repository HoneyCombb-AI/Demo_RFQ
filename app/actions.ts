"use server"

const CODE_MAP: Record<string, string> = {
  "4521": "/jal",
  "5281": "/almity",
  "1001": "/generic",
  "1324": "/sauto",
  "8191": "/obsc",
  "6061": "/sfs",
  "3742": "/argl",
  "2847": "/bhg",
  "9173": "/sndfts",
  "4836": "/walchandnagar",
  "7265": "/pbgl",
}

export async function loginWithCode(
  code: string
): Promise<{ error?: string; success?: boolean; redirectUrl?: string }> {
  const route = CODE_MAP[code]
  if (!route) {
    return { error: "Invalid code. Please try again." }
  }
  return { success: true, redirectUrl: route }
}

