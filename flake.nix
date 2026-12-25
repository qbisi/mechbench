{
  description = "Interactive battle workbench for mechcore RPC";

  nixConfig = {
    extra-substituters = [ "https://qbisi.cachix.org" ];
    extra-trusted-public-keys = [
      "qbisi.cachix.org-1:FUbVbR4ivzvO+Dxu88VHuTbOT7zfH75rRnTn4dZB8+g="
    ];
  };

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";
  };

  outputs =
    {
      self,
      nixpkgs,
    }:
    let
      supportedSystems = [
        "x86_64-linux"
        "aarch64-linux"
        "aarch64-darwin"
      ];
      forAllSystems = nixpkgs.lib.genAttrs supportedSystems;
    in
    {
      overlays.default = final: _prev: {
        mechbench = final.callPackage ./package.nix { };
      };

      packages = forAllSystems (
        system:
        let
          pkgs = import nixpkgs {
            inherit system;
            overlays = [ self.overlays.default ];
          };
        in
        {
          inherit (pkgs) mechbench;
          default = pkgs.mechbench;
        }
      );

      checks = forAllSystems (system: {
        inherit (self.packages.${system}) mechbench;
      });

      formatter = forAllSystems (system: nixpkgs.legacyPackages.${system}.nixfmt-tree);
    };
}
