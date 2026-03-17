interface DifficultyStyle {
  tagColor: "green" | "orange" | "red" | "default";
  textColor: string;
}

const difficultyConfig: Record<string, DifficultyStyle> = {
  easy: {
    tagColor: "green",
    textColor: "#389e0d",
  },
  medium: {
    tagColor: "orange",
    textColor: "#d46b08",
  },
  hard: {
    tagColor: "red",
    textColor: "#cf1322",
  },
};

export const getDifficultyStyle = (difficulty?: string): DifficultyStyle => {
  const normalizedDifficulty = difficulty?.toLowerCase();

  return (
    difficultyConfig[normalizedDifficulty ?? ""] ?? {
      tagColor: "default",
      textColor: "#334155",
    }
  );
};
