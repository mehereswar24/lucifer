# nix/overlays.nix — Expose pkgs.neptune-agent for external NixOS configs
{ inputs, ... }:
{
  flake.overlays.default = final: _: {
    neptune-agent = final.callPackage ./neptune-agent.nix {
      inherit (inputs) uv2nix pyproject-nix pyproject-build-systems;
      npm-lockfile-fix = inputs.npm-lockfile-fix.packages.${final.stdenv.hostPlatform.system}.default;
      rev = inputs.self.rev or null;
    };
  };
}
