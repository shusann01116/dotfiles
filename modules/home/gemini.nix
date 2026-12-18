{ config, lib, ... }:

let
  # Eval-time enumeration reads the flake's store copy: only git-tracked
  # files appear. New skills/rules must be `git add`ed to get linked.
  geminiRepo = ../../package/gemini;
  link = rel: config.lib.file.mkOutOfStoreSymlink "${config.dotfiles.dir}/package/gemini/${rel}";

  entriesIn = dir:
    lib.attrNames (lib.filterAttrs (_: t: t == "regular" || t == "directory") (builtins.readDir dir));

  linksFor = sub:
    lib.optionalAttrs (builtins.pathExists (geminiRepo + "/${sub}")) (
      lib.listToAttrs (map
        (name: {
          name = ".gemini/config/${sub}/${name}";
          value = { source = link "${sub}/${name}"; };
        })
        (entriesIn (geminiRepo + "/${sub}")))
    );
in
{
  # ~/.gemini/config stays a real directory: Paseo-managed skills, MCP config,
  # and local state coexist with these repo-managed links.
  home.file = lib.mkMerge [
    {
      ".gemini/config/GEMINI.md".source = link "GEMINI.md";
    }
    (linksFor "rules")
    (linksFor "skills")
  ];
}
