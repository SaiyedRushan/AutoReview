import { NextResponse } from 'next/server';

const SHORTCUT_API_URL = 'https://api.app.shortcut.com/api/v3';

export async function GET() {
  const apiToken = process.env.SHORTCUT_API_TOKEN;

  if (!apiToken) {
    return NextResponse.json(
      { error: 'Shortcut API token not configured' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${SHORTCUT_API_URL}/members`, {
      headers: {
        'Content-Type': 'application/json',
        'Shortcut-Token': apiToken,
      },
    });

    if (!response.ok) {
      throw new Error(`Shortcut API error: ${response.statusText}`);
    }

    const members = await response.json();
    
    // Filter and format the members data
    const users = members
      .filter((member: { disabled: boolean }) => !member.disabled)
      .map((member: { id: string; profile: { mention_name: string; name: string; email_address?: string } }) => ({
        id: member.id,
        profile: {
          mention_name: member.profile.mention_name,
          name: member.profile.name,
          email_address: member.profile.email_address,
        },
      }));

    return NextResponse.json(users);
  } catch (error) {
    console.error('Error fetching Shortcut users:', error);
    return NextResponse.json(
      { error: 'Failed to fetch users from Shortcut' },
      { status: 500 }
    );
  }
}

