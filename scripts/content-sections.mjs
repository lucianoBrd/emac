export function paragraphs(values = []) {
  return values.map((value) =>
    /^<(p|div|ul|ol|blockquote|h[1-6])(?:\s|>)/i.test(value.trim())
      ? value
      : `<p>${value}</p>`,
  );
}

export function makeAlbum(value, id, logo, suffix) {
  if (!value) return undefined;
  return {
    ...value,
    id: `${id}-${suffix}`,
    slug: value.slug || `${id}-${suffix}`,
    image: value.image || logo,
    titles: (value.titles ?? []).map((track, index) => ({
      ...track,
      id: index + 1,
    })),
    platforms: value.platforms ?? [],
  };
}

export function makeSong(song, id, logo, title) {
  return {
    ...song,
    id,
    title,
    description: song.description ?? "",
    verse: (song.verse ?? []).map((verse, index) => ({
      ...verse,
      id: `${id}-verse-${index}`,
      description: verse.description ?? [],
    })),
    music: makeAlbum(song.music, id, logo, "chant"),
  };
}

export function makeSocial(social, id) {
  return {
    ...social,
    id,
    background: social.background ?? "",
    social: social.social ?? [],
  };
}
