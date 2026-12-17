export type Nutrition = { kcal: number; protein: number; carbs: number; fat: number };
export type Food = Nutrition & { id: string; name: string; brand?: string; image?: string; barcode?: string; ingredients?: string; amount: number; unit?: string; source?: string };
export type MealName = 'Śniadanie' | 'Drugie śniadanie' | 'Obiad' | 'Podwieczorek' | 'Kolacja' | 'Przekąski';
export type Entry = Food & { entryId: string; meal: MealName; date: string; createdAt: number };
export type Profile = { name: string; age: number | ''; sex: 'female'|'male'|'other'; height: number | ''; weight: number | ''; activity: number; goal: 'maintain'|'healthy'|'active'; theme: 'light'|'dark' };
export type Measure = { id: string; date: string; kind: string; value: number };
export type State = { profile: Profile; entries: Entry[]; water: {id:string;date:string;ml:number}[]; measures: Measure[]; favorites: Food[]; recipes: {id:string;name:string;items:Food[];servings:number;createdAt:number}[]; history: Food[]; onboarding: boolean };
