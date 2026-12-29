# Blustream Matrix

Controls Blustream HDMI and HDBaseT matrix switchers over Telnet.

## Setup

- **Address and Telnet port:** as set in the matrix. The default port is 23. If the connection is refused, check that Telnet is turned on in the matrix and that the port is right.
- **Number of inputs and outputs:** choose the size of your matrix.
- **Time between status requests:** how often the module asks the matrix for its state.
- **Use the status of the matrix:** turn this off if feedbacks and variables show the wrong state. They then only follow your buttons.

## Actions

| Action                     | What it does                                                          |
| -------------------------- | --------------------------------------------------------------------- |
| Select Input               | Chooses the input for Switch Output. Nothing is sent to the matrix    |
| Switch Output              | Connects the selected input to an output                              |
| Input to Output            | Connects an input to an output in one step                            |
| Enable/Disable CAT output  | Turns power over HDBaseT (PoH) for an output on or off, or toggles it |
| Enable/Disable HDMI output | Turns an output on or off, or toggles it                              |
| Mute output                | Mutes or unmutes the audio of an output, or toggles it                |
| Power control              | Turns the matrix on or off                                            |

## Feedbacks

- **Status for input:** the input is selected.
- **Status for output:** the output shows the selected input.
- **State for HDMI output** and **State for CAT output:** the output is disabled.
- **State for output MUTE:** the output is muted.

## Variables

- `input_route1`, `input_route2` and so on: the outputs that show this input, such as `1.3.`
- `output_route1`, `output_route2` and so on: the input shown on this output.

## Limits

Commands differ between Blustream models, so some actions may not work on yours.
The connection log shows a warning when the matrix reports an error.
