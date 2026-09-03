export type SurveyOption = {
  id: "A" | "B" | "C" | "D";
  label: string;
  imageUrl: string;
};

export type SurveyConfig = {
  id: string;
  title: string;
  subtitle?: string;
  options: SurveyOption[];
  questions: {
    askComment: boolean;
    askLikelihood: boolean;
  };
};

export const SURVEYS: Record<string, SurveyConfig> = {
  "lumbung-packaging-v1": {
    id: "lumbung-packaging-v1",
    title: "Help us pick Lumbung’s packaging",
    subtitle: "If you saw these on Amazon, which would you be most likely to buy?",
    options: [
      { id: "A", label: "Option A", imageUrl: "/surveys/lumbung-v1/a.png" },
      { id: "B", label: "Option B", imageUrl: "/surveys/lumbung-v1/b.png" },
      { id: "C", label: "Option C", imageUrl: "/surveys/lumbung-v1/c.png" },
      { id: "D", label: "Option D", imageUrl: "/surveys/lumbung-v1/d.png" },
    ],
    questions: {
      askComment: true,
      askLikelihood: true,
    },
  },

  "lumbung-flavors-v1": {
    id: "lumbung-flavors-v1",
    title: "Help us pick our launch flavors",
    subtitle: "Which flavor would you be most excited to try?",
    options: [
      {
        id: "A",
        label: "Himalayan Salt",
        imageUrl: "/surveys/lumbung-flavors-v1/himalayan-salt.png",
      },
      {
        id: "B",
        label: "Sweet Chili",
        imageUrl: "/surveys/lumbung-flavors-v1/sweet-chili.png",
      },
      {
        id: "C",
        label: "Sweet Glaze",
        imageUrl: "/surveys/lumbung-flavors-v1/sweet-glaze.png",
      },
    ],
    questions: {
      askComment: true,
      askLikelihood: true,
    },
  },
};