// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 Aquavelle / Innvt contributors.

import { NextResponse } from 'next/server';
import packageJson from '../../../../package.json';

export function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: 'aquavelle-website',
      version: packageJson.version,
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    }
  );
}
