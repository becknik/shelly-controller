with import <nixpkgs> { };
mkShell {
  packages = [
    nodejs_24
    android-tools
  ];

  shellHook = /* bash */ ''
    adb reverse tcp:8081 tcp:8081
    # firewall-cmd --zone=home --add-port=39537/udp
  '';
}
