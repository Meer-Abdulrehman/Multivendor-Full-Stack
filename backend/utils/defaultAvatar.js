const getDefaultAvatarUrl = (name = "User") => {
  const safeName = encodeURIComponent(name.trim() || "User");
  return `https://ui-avatars.com/api/?name=${safeName}&background=0D8ABC&color=fff&size=128`;
};

module.exports = getDefaultAvatarUrl;
