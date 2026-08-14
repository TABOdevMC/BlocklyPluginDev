# Datapack Function Editor

This repository now includes a browser-based Minecraft datapack function editor. Features:
- Create, edit, and delete .mcfunction files in a simple file tree.
- Choose a namespace and pack_format (pack.mcmeta) value.
- Export a datapack as a ZIP ready to drop into your Minecraft "datapacks" folder.

Usage:
- Open the site (Pages) or index.html locally.
- Create functions, edit them, then click "Download datapack ZIP".
- pack_format: enter the numeric pack_format for the Minecraft version you target (default is 15; update if needed).

Future improvements:
- Syntax highlighting with CodeMirror/Monaco
- Direct commit/push to the repository via OAuth
- Snippet library and linting

