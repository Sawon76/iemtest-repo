
import { AppData, Expense, RecurringTransaction, UserProfile } from "../types";

// The files we store in Drive
const FILES = {
    EXPENSE: 'Expense.json',
    BUDGET: 'Budget.json',
    PROFILE: 'Profile.json',
    RECURRING: 'Recurring.json'
};

export interface DriveFileIds {
    expense?: string;
    budget?: string;
    profile?: string;
    recurring?: string;
}

// Helper to handle API errors
const handleResponse = async (res: Response, context: string) => {
    if (res.status === 401) {
        throw new Error("UNAUTHORIZED");
    }
    if (!res.ok) {
        const text = await res.text();
        throw new Error(`Drive API Error (${context}): ${res.status} ${text}`);
    }
    return res;
};

export const getGoogleUserInfo = async (accessToken: string) => {
  const res = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  await handleResponse(res, 'UserInfo');
  return res.json();
};

// Search for a specific file by name in AppData folder
export const findFileId = async (filename: string, accessToken: string): Promise<string | null> => {
    const q = `name = '${filename}' and 'appDataFolder' in parents and trashed = false`;
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&spaces=appDataFolder&fields=files(id,name)`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
    await handleResponse(res, `Search ${filename}`);
    const data = await res.json();
    return data.files && data.files.length > 0 ? data.files[0].id : null;
};

// Read file content
export const readFile = async (fileId: string, accessToken: string): Promise<any> => {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${accessToken}` }
    });
    await handleResponse(res, `Read ${fileId}`);
    return res.json();
};

// Create or Update file
export const saveFileToDrive = async (filename: string, data: any, accessToken: string, existingId?: string): Promise<string> => {
    let fileId = existingId;
    
    // If we don't have an ID, try to find it first (to avoid duplicates)
    if (!fileId) {
        fileId = await findFileId(filename, accessToken) || undefined;
    }

    const fileContent = JSON.stringify(data, null, 2);

    if (fileId) {
        // UPDATE existing file
        const res = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: fileContent
        });
        await handleResponse(res, `Update ${filename}`);
        return fileId;
    } else {
        // CREATE new file
        // 1. Create Metadata
        const metadata = {
            name: filename,
            parents: ['appDataFolder']
        };
        
        const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(metadata)
        });
        await handleResponse(createRes, `Create Metadata ${filename}`);
        const createData = await createRes.json();
        const newId = createData.id;

        // 2. Upload Content
        const uploadRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${newId}?uploadType=media`, {
            method: 'PATCH',
            headers: {
                Authorization: `Bearer ${accessToken}`,
                'Content-Type': 'application/json'
            },
            body: fileContent
        });
        await handleResponse(uploadRes, `Upload Content ${filename}`);
        return newId;
    }
};

// Load ALL data at once
export const loadAllData = async (accessToken: string): Promise<{ 
    data: Partial<AppData>, 
    ids: DriveFileIds 
}> => {
    // 1. Find all file IDs in parallel
    const results = await Promise.all([
        findFileId(FILES.EXPENSE, accessToken),
        findFileId(FILES.BUDGET, accessToken),
        findFileId(FILES.PROFILE, accessToken),
        findFileId(FILES.RECURRING, accessToken)
    ]);

    const ids: DriveFileIds = {
        expense: results[0] || undefined,
        budget: results[1] || undefined,
        profile: results[2] || undefined,
        recurring: results[3] || undefined
    };

    // 2. Read contents for found files
    const loadPromises = [
        ids.expense ? readFile(ids.expense, accessToken) : Promise.resolve({ expenses: [] }),
        ids.budget ? readFile(ids.budget, accessToken) : Promise.resolve({ monthlyBudgets: {} }),
        ids.profile ? readFile(ids.profile, accessToken) : Promise.resolve({ profile: null }),
        ids.recurring ? readFile(ids.recurring, accessToken) : Promise.resolve({ recurring: [] })
    ];

    const [expenseData, budgetData, profileData, recurringData] = await Promise.all(loadPromises);

    return {
        data: {
            expenses: expenseData.expenses || [],
            monthlyBudgets: budgetData.monthlyBudgets || {},
            profile: profileData.profile || null,
            recurring: recurringData.recurring || []
        },
        ids
    };
};
