import cloudcordLogo from "@assets/icons/cloudcord-tab-color.png";
import nim from "@assets/icons/cloudcord-nim.png";
import { React } from "@metro/common";
import { AccessibilityInfo, Animated, Image, Pressable, Text, View } from "react-native";

const pixelWords: Record<string, [number, number, string]> = {
    "CloudCord": [
        288,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAASAAAAAgCAYAAACy9KU0AAABE0lEQVR42u3dwQ2DMAwAQKfKAt2h+0/UHToC/fNBUZwQ4O5XqRRKkBVbTihx4PvbtujweZfSc3zr+XvPR5+j8Wodn7OfP8aO/8stA84iAAECEPA8NTuH3x+//9yak++/31sTIG5dQ8p+/jADAgQgAAEIuIma3bdx9Rw7u8bUWrMY3TfTez2r9w3N7jvLvp7W+5HdJzd7/M2AACkYIAABxGl9QKHvJDWHX70PZbW1W8a/7fdH17xGj78ZECAFAwQggFADAuLu+xuZAQECECAAAUxTj9aWtPYdZPcVEI+qaXj+zIAABCBAAAIYoqz2XqbRa4lm74fy9P9/tfeCXW0/oFh8PyzvBQOkYAACEAAAAAAA0/wBSVG/LlaDd/4AAAAASUVORK5CYII="
    ],
    "Add-ons": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA3UlEQVR42u3bwQ3DIAwAQKi6QHfo/hN1h4yQ/vNBiBCb5O5XqYoDkoUtk1oaftu+lw7fT60lUOt9Z79fdHzW8rIFIAFBAgLXeo/2MMf/H3/recAJCBIQkICQRj17bjX6vN65Y6/s8aOdvf7V9vvq9TsBQQkKEhAowXPA1e9u9tbw0fGje6LZ6x+dC8+OH3131wkISlCQgEC2HnB2T4LvBTPtd6uHNAcEJSggAeHuPWD0XTpYqQfvnUM6AUEJChIQeNpd0NlzmOzxnz4HKzf7/tEcEJSggAQEAAAASOIPeMCS96/THi0AAAAASUVORK5CYII="
    ],
    "Plugins": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA5UlEQVR42u3cwQ2DMAwFUIK6QHdg/4nYoSPQew9FwRic9r1bDxUNxYq/HNHW17ZNiZZna5Hv9/6+6PWI/R/uf5/ZLQAFCAoQuFY7u6fPzggyCHZAQAGCAgQOe0zmWqUycLW5bPYcdvT1Rq9vBwQtKChAQAaUQStnmOzMdvb6Pz/3rid7rmwHBC0oKECgWgaM9vzOZlLZXibMfv7tgKAFBQUIVMuAMtzYGYR732G0N4e0A4IWFBQg8O9nQaOZp/dsX7UMdvV7VO++/6M/b+aAoAUFFCAMxozvxzKwOa4dEFCAoACBL96uB4ds9GystgAAAABJRU5ErkJggg=="
    ],
    "Themes": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAAxklEQVR42u3bywmAMAwA0FZcwB3cfyJ3cAS99yKlP7XvncUYISSxGEPiOK8rNLRvMebES6+HmhavAAUACgDms+bO3GZ2dABQAKAA4F87wNuUnkvk7iS1z0FKd6rW8UfnPzq+DoARCBQATCjWnslrz3yt7/e2+KXP9/X8e58r6QAYgUABQHAOQOfv9LPn/7QTtD4H0gEwAoECADsA/m8Ym39pvKcdIr2/DoARCBQA2AHMuL2/Q8+e/+j/IXQAjECgAAAAAODnbowxeHgZoGzXAAAAAElFTkSuQmCC"
    ],
    "Fonts": [
        160,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAKAAAAAgCAYAAACVf3P1AAAAuUlEQVR42u3bwQ2DMAwAQAexADuw/0TswAjw54MgIQZx9+sHqmDZrl3Ksm5bdDRPpQS3nT2vr53v4JEiABGAkGHUsyEDIgBBAKIHjJfPuaLx3PHpOejVHrr2+9TOCXufvwyIEowAhBQluwdqvdu8er3s+2fvgrN3yzIgSjACEMIumO7OeuLa3wjmgCjBIACxC+Z7PWFUzimPn4/XlwFRghGA8M8eMHsOFd4zTv0vgAyIEowABAAA6GIHHwNUeM3YlhAAAAAASUVORK5CYII="
    ],
    "Community": [
        288,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAASAAAAAgCAYAAACy9KU0AAAA/klEQVR42u3dQQ6DIBAF0KHxAr1D73+i3qFHsHuThhhwEPrerhuIRX8Yglii4v3Z92jwepYSsIja83D1/T66/94ebilAAAECCCBL6V1jrlajQliDMgMClGAAAgiYX7lbTdm676j3mtW/9392/M+2N/r6e9+P2f21/h+jx98MCFCCAQIIIM0Wi+1rOLZ3/F1rr7VGnr3/u8ke/7uvWdkHBCCAAAEEIIAAAQQggAABBPDD1nsfifOAIKbdZ1V7/s2AACUYgAACYpl3wXrXhK3vPvku2dprADHZmcux+JnN2ecZmQEBSjBAAAHEsO+CAeG7Y5GzpmQGBCjBAAEEkOYLdYiznjU3+RwAAAAASUVORK5CYII="
    ],
    "plugins": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA6UlEQVR42u3cwQ3CMAwFUAexADuw/0Ts0BHKteKCojSJ0753Q0JFJLXiL1ctkdxn2/ea779fpQTT9sP613lYAlCAoACBsYoMAk5AUICAAoTbeNbO2Wplz2RnZ8rW62Xbj95z2NX/b+vvOwFBCwoKEBidAXv30L+fzenmZtDWDNM7s42+/2bPlZ2AoAUFBQhky4BwZf8yYWvmNQcELSigAGG1DNi7B5ZB+mYQxt6vtXNIJyBoQUEBAqs/CxqD3wPa+mxltgx2dgbJvv6x2HtnzQFBCwooQFhc8Z7NiCtnEvvnBAQUIChA4OALuvCLbDmM4EoAAAAASUVORK5CYII="
    ],
    "Import": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAA10lEQVR42u3czRGCMBAG0I1jA/Zg/xXZgyXAPRcmml/y3tkBRvlmN2QxRebzPY5o6P1KKeBHV/dn6f318JWyMwFAAGBXz9IeqnYPBioACAAIAIxdA8Rkz3Wj8b7DbPseta+n9vnz45Veb+vfo/T6VQC0QCAAsKE0ehYjP15pj9n787176Nbn/7cH773vYxYItEAgABDL7wOwlrvNeqkAaIFAAMAagKg8m+L9CBUABAAEAGZfA/Sex47Nn3tfzQZZg6gAIAAgABCD3wcI/zWJCgACAAIAKzsB1z1of9Lp+gwAAAAASUVORK5CYII="
    ],
    "plugin": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAA00lEQVR42u3czQ3CMAwG0BixADuw/0TswAjtnVtk8tP6vRsSQiLpJzsuNNrmPt/j6Hn/+xXRWLYfV1v/hy2lMgFAAKCq0IOiAoAAgABAKc/eOXuv3Xvyf58psp+3236Mvg+z+vuqAGiBQACg4hlgdE/3+9qcfu0ZJNtDj+7ZZ19/KgBaIBAAEAAQABAAEABoxe8DZOe+5v65OfvsubsKAAIAAgDOALN7+GzP2/vbmt168Ox6j16/u/1nWwVACwQCAAWF5+y0Sz8L1X0YFQAEAAQAOp0qV29qYy+QtwAAAABJRU5ErkJggg=="
    ],
    "theme": [
        160,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAKAAAAAgCAYAAACVf3P1AAAArklEQVR42u3bwQmEMBAF0ERswB7svyJ7sAS95yCEaDLB964LZkc+k2GWzanScV7X0+f7lvPI5zGXxStAABFAEEAEEAQQAYQecu1erlW51+t9XmrcS759/t/r1wFxBSOAEGMGnP234NrnRTu/9fvNVr8OiCsYAYQhVq+g715M/TogrmAQQMyA8f39Pylf168D4gpGAMEMGGHGKfderXuw6DPk6Pp1QFzBCCAAAEAXNzEGXDyiWHjNAAAAAElFTkSuQmCC"
    ],
    "add-on": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAAr0lEQVR42u3b0Q2AIAwFwGJcwB3cfyJ3cATcQEOCoHD360cTzAtYS4rBHGfOd8/3LaWR61NmsQQIAAgACAAIAAgACACMbY3CPnap0r537fpRuY8/utbv/+31fqpvB8ARCAQAJpR6z8LUnp35W/3eZ+LZ198OgCMQCACE/wDT98F7c1/ADgACAAIAb38DtO7Dgh0ABAAEAOJTs0C957Nnrx/uA5gFAkcgEAAAAACo5wJQgmeXQ6zzdgAAAABJRU5ErkJggg=="
    ],
    "Overview": [
        256,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAQAAAAAgCAYAAAD9qabkAAAA7UlEQVR42u3dwQ3DIAwAQFN1ge7Q/SfqDhkh/eeDUExI4O7dqgiQZRtESxz8tn2PRN9PKQFJavvTfmvzMgUgAAACALCSkl1TqdFABgAIAIAAANzSOyY75+39/eh8D6J1/K3jHT1/2fOR3WO6ev3Prnfrfjh+XgYASgBAAAD0AMLd8rSatVaznR3v7PcqzvY8Zlt/GQAgAAACAKAHMK5HMLomZq31lwEAAgAgAAAz9QBq575X3w1frea+2/zrucgAAAEAEACANOVp/wvQ+83Bp70HEJO9y9/73H219yBqvy8DACUAIAAAAAAAANP5Ay1znAdJ8mLsAAAAAElFTkSuQmCC"
    ],
    "Tools": [
        160,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAKAAAAAgCAYAAACVf3P1AAAAtElEQVR42u3bwQ2EIBAF0MFsA/aw/VdkD1sC3rnoRmRCeO/mBROZMJMfKdE4frXGi757KcFt/+7HbN93s8UoQBQgZCi9ZxIzXu5MaAYEBYgChBs+s+de0TkXy37/at/fCYgWjAKENWfA3rlWu1773K6X/f7Vc0UnIFowChDkgIx3NRM/zQXlgGjBoAAxAzLfTBgPc8WrHNQJiBaMAoRwJ8T/gMPvZWffA3cCogWjAAEAAIY4AZC8W9DASyv8AAAAAElFTkSuQmCC"
    ],
    "Customization": [
        416,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAaAAAAAgCAYAAABU8aw1AAABOElEQVR42u3duxHCMAwAUJnLAuzA/hOxAyOEPo3JxT+R9zoKCFjx6WxhpUTF+7PvccHrWUrQTC0extv4G3/xz+JhCACQgACQgACgpy0a73Ee3398bY+UzNy/4m8UrIAAkIAAQAICIInyb/+rb13DisF7xq2vv/rvn/17W8djtXi7/8d+n9H3W/b5ZwUEQNiCA0ACAoBQA+r3edl6O61WM2s9/lfj0zueq8+X2ffv3cc/+/wbfX0rIADCFhwAEhAAxMhecHHz3k61XnZ6RxEL1VRWP4cCVkAASEAAIAEBMM12tgZytbfQ6jWR1nvonodE5prP6r3tsAICAAkIAAkIAOLnc0Ctz8XU9pB7n8OJZM8fCeegIlMNpncvrt41o9nz7+7xv/v8swICQAICQAICAAAAAAAAADjlC2VIFwOLItj9AAAAAElFTkSuQmCC"
    ],
    "Diagnostics": [
        352,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAWAAAAAgCAYAAAAsTqKUAAABLklEQVR42u3czRHCIBAG0MWxAXuw/4rswRLi3QuTCbAQ3rt5gvyww3zBLZ/vcURD71cp0VFtvr3Hh0zZ77/119bDLQBQgAEUYAD6K1czHZkQxDYZMHbAAAowAAowQGyXAUfnjOrsOeWrGVj2uejW49fmM3q83e7/7M//7uuv9Tet1uPZAQOIIAAUYAAGeM4+wdkzy6hkSP+/z17P6hlm9vWPHj87o2w9397rb/feFnbAACIIAAUYgJABx2z/tedeahnn1fdBbwbP3w4YIEQQACjAALF2Brx6f9LZele0zqCIqc+Bs/fztwMGCBEEgAIMQOT3A47kDCUW7wc6+3/bZ+sHPfp9XO159/7mstv6y75eO2AAEQSAAgzAAM4kxr17UTh3CnbAACjAAAowwNZ+3fTzZlS8YU8AAAAASUVORK5CYII="
    ],
    "BotCord": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA4ElEQVR42u3czQ3CMAwGUAexQHdg/4nYgRHaey+ocqL8vXfjBDFYyac6lO/vPKOhz1FKLORfvWqvN/v9rFb/1X4fLyWDfjQgaEDY07t2hrifge+vZZK2GVP97YCABgQNCGQy4GgZKBo/B8u+/9MMV/u5YjbjjV7/p/XLZmg7IDiCAhoQFlN6z4LWzkCtZzVn+7yzrad2pht9/XZAcAQFDQiEWVDY5n6jHRA0IGhAYPdZ0N0zTTZD936uiB0QNCCgASHMgsY899F2/1/Q2e4DxuD3Uc2CgiMooAEBAAAAOrkAryScB6WIa1MAAAAASUVORK5CYII="
    ],
    "Developer": [
        288,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAASAAAAAgCAYAAACy9KU0AAABEklEQVR42u3cyw3CMAwAUAexADuw/0TswAjl3ksV5YOTvnfjAKWksmzLuHy+xxEdvV+lBNuofT6cPzUefgJAAAIEIIBZylWNf1XTt76f2Kon5LyRAQECEIAABKT0jM5zP+cewfl1a09p9FzSv3tid5/Lmn3/va83+vnL9vy3zonJgAAlGCAAAcQyPaBscyWtPSj37/5nXn+18+/9eTIgQAkGCEAAcZse0Oy5iNh8Hw/OPxLNNcmAACUYgAAExDY9oNH7YWbPrdT+t23097dfJ5buwTh/GRAgAAEIQEAsshN6ds2afR/O6J5X9n0wq+3nWW2n+er7sGRAgBIMQAAC0jJjQpjzCXNYMiBAAAIQgIDd/QBA4b+gm3/AOgAAAABJRU5ErkJggg=="
    ],
    "CloudSync": [
        288,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAASAAAAAgCAYAAACy9KU0AAABGklEQVR42u3dQQ7CIBAF0MH0At7B+5/IO/QIdW9MSANlwL63c2FqLZnAzxRKVLz344gGr2cpLd8/e/3W69Gm9rxqz6d1vBkPa3n4CwAFCFCAAEYpo9fwV2dC1vyxVAbU+3kaH2ZAAAoQoAAB/LT1XjOvvsYe3YcyWwbS+/5Hy86Memdgs/0fvX+PGRBgCQYoQADDbKFv5dIM4PvzbBnZ6AzkbCaS/S5iLJ5p1cZfdt+UGRBgCQYoQAAhA+KWer8rOHsGZwYEoAABChDAINvZPozs/YAIfVhxXebUuw8JMyBAAQJQgICYdE/o7HPBsvdHyT6X6t/u/27ngq2+J7b9gABLMAAFCIjbZkAQ+pLC2fRmQIACBKAAAYv7AJ4Ov9cB3ROIAAAAAElFTkSuQmCC"
    ],
    "Previews": [
        256,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAQAAAAAgCAYAAAD9qabkAAAA+klEQVR42u3dixHCIBAFQHBswB7svyJ7sIRYApPh+JzsVhAJ3vAuhNTP97rKQO9XrYW/0Zov7ncuD0MACgCgAAAnqdGZTkYEKwBAAQAUAGBLz5L8OfPdfQytHkT0vojZPZTZPZ3oHs/s8e+db3fn427zzwoARABAAQD0AEqiveijM2dvZo6+3tl6ey7Gf+99M1YAIAIACgCgBxCZ+aIzzOwMN/q8BM4e/1aPZfT/zwoARABAAQD0ALy/v+73R2fC7PfvtPkXva+ltQ/CCgBEAEABAIozATd+7j76elafB7B6fFZ/JyLbeQy7vf9vHwAgAgAKAAAAAAAc7wf2QKg+V/aquwAAAABJRU5ErkJggg=="
    ],
    "Account": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAAyUlEQVR42u3cyw2DMBAFQDtKA/RA/xWlB0ogdy5oZfzBnrlFirIC8rS21iKnG7/jPFPAvuWcYFJ3eYj+/z9uKfQjgCCAsKZv6Rr3+v3rZ3tC0AFBAAEBhGHkp+capb8XnTtGrVa/tF7t59/7fvd+/jogWIKCAAKp8xwwvfxs3er1Z5vLtr7+1ntmHRAsQUEAgdH2gLXnIqADAgIIAgiMswcc7Swd6ICAAIIAAu89Cxp9x8zT9WavHz37WPv60QFBAAEBBAAAAGjiD4p1f5x+OuLSAAAAAElFTkSuQmCC"
    ],
    "Fake": [
        128,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAIAAAAAgCAYAAADaInAlAAAAtElEQVR42u3asRGDMAwFUDmXBdgh+0+UHRgBepoUtnxy/F5HEQjcP8nItO95XTHR52gtCvl1/9X+72ivYGsCIADs7L1az0YFQAAQAOasAaq9l0fxuUPvXGH2/asAWgACwLZa9l5A9R6c3bOzf997PhVAC0AAMAdYpYdH8bnE6OeV/TxUAC0AAcAa4F++yZs9S39e73ncuybIXoOpAFoAAkDYC9hkDjB6L8D3AGgBCAAAAAu5AfM7XD4hi3/rAAAAAElFTkSuQmCC"
    ],
    "Profile": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA5ElEQVR42u3cyQ3DIBAFUIjSQHpI/xWlB5fg3HOJEDBs7xXgDY+YL2zy57rv1NH7lXOim9Lxqx2Pf+drPd7R9xft4RUGBQgKEIiVW/f00RlB5jvr+e52/2ZAUICgAIFgz9V7/NbrRK3XRVtn6OiMtPs63OjxNwOCFhQUIHB6Bizt0Wf7tvH3eKXXW5tRW2ew2sx92rpi6fibAUELCgoQmC0D1vb8vTMJrLQuaAYELSigAGH2DChzcbLe778ZELSgoACBtPieMGnxPT9G/w84+vmM3id2t/P7HxC0oIACBAAAABjkCzZyhD6VyYk7AAAAAElFTkSuQmCC"
    ],
    "0": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAZ0lEQVR4nO2XwQ3AIAwDbW/QHbr/RN2hI9A/HyvqIwh874AiLpEMYXjeMVDgvshKvdCMjm+Azrlz6mbEndfxCtT9AvzrcKZ6n9CM0gCioBmlAUTB6nlgppoPkgeW3wK6gvwLtp+BED4SZSA0igpurgAAAABJRU5ErkJggg=="
    ],
    "1": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAXElEQVR4nGNkIBHcef//Pz55FUFGRlLMY2IYYMA04h3AQmmcj0bBkE+EjKRqGC0Hhl0aYBp1AMNoFAwwYBp1AMNoFAwwYBrxDmCkdxsQvd/ANOKjgGmgQ2AUjAIABZcQAUZpFrkAAAAASUVORK5CYII="
    ],
    "2": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAaklEQVR4nGNkQAN33v//z0BFoCLIyIhPnolhgAHTiHcAI6E4JxSH6IBU85hGfBQwDXQIMFJqAKnlxmgaGHpp4A6FdcNoXTD00sAdGsf5oAsBphHvAEZKy/LRKBh5aYBSMNoeGHRpYBSMAgCQMCAyoa1NbgAAAABJRU5ErkJggg=="
    ],
    "3": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAaklEQVR4nGNkQAN33v//z0BDoCLIyIjMZ2IYYMA04h3ASGkIEEoz6HE+GgVDPw3coTDOB10IMI14BzASCgFK64bRcmD41wWUlhNMDAMMmEa8A1ioXbaPRsGQS4SMtO4XjNYFgz4NjIJRAACRDRw151XlUgAAAABJRU5ErkJggg=="
    ],
    "4": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAa0lEQVR4nO2UwQ3AMAgDjZUFukP3nyg7dITk30cjRCvUmPsmD4szGJz0awzP//Mwe3onkqF8gPa281Lw/w70hfP7Xkc7QiRD+QDN67wUbFdC+/rWrzpFJEP5ABadQPSOUF4BawJIhvIBimICPYsbznbJqXAAAAAASUVORK5CYII="
    ],
    "5": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAYklEQVR4nGO88/7/fwYaAhVBRkZ88kwMAwyYRrwDWCiNw9EoGPKJkHG0HGAY6Q5gpLaBhNIUernCxDDAgGnUAQyjUTDSo4CF1Hw77EKAacQ7gBE9BKjdPhjtFwz6RDgKRgEAqksUcAJZ3BIAAAAASUVORK5CYII="
    ],
    "6": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAZUlEQVR4nGNkIADuvP//n4ECoCLIyIhPnolhgAHTiHcAI6lxTihOR6NgyCVCRnrH+aALAaYR7wBGSst6QmC0Lhh55cAdEs1jYhhgwDTqAIbRKBjpUcCILkDtumG0Lhj0aWAUjAIAVYscM63PwCYAAAAASUVORK5CYII="
    ],
    "7": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAYklEQVR4nO2SwQnAMAwDJdEFukP3n6g7dITkm58JBTtg3c8fI3Ti+42BRJ6bXG+hGLUPcO06i9jdlNorUHUD/Psgch5tSChG7QMw27kVHDdCZjs/rgE5AKygGDkArMAY1DIBIbgUN5wewcgAAAAASUVORK5CYII="
    ],
    "8": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAcElEQVR4nO2WwQnAMAwDLZEFukP3n6g7dIT0708wNTitfO8kCEnGgTmue057wXkAkfO0YigvAKvMo5n691b3KR8Bqx0Y2Zl+zgHKC4B3oHeBXAkRnfPsjtCKobyAEXUguyOUj4C/2wWe/hNu34GmeQDgzSQ4ryoJoAAAAABJRU5ErkJggg=="
    ],
    "9": [
        32,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAa0lEQVR4nO2W0QnAQAhDTTboDt1/otuhI1z//ehx1GIheb+CBCNGRGJcc0Yh5wE81RnNUF4AVp6vPMzs9qO8BfQEohnKC8DXWZDxHfjdEqK6obNAbwfGy3+C0QzlBaA6C3Z/SMpbwO4JGHMDW3kcMwvlnUoAAAAASUVORK5CYII="
    ],
    "Available": [
        288,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAASAAAAAgCAYAAACy9KU0AAABJ0lEQVR4nO3cwY3DIBQFQLNKA9tD+q/IPaSE7H0vCIF5GM/cIiUGPtITIOJyVJyf7/do8P4tpeX7tKnNx+j67z7/s+vZ6ty8/j/pDgDPJYCAGAEExJTePfHqe2jG2m2+7zae82b9rbECAmIEEBAjgICYV++esnYm9P9z7Xm9/bn696169+S73wPZrf6j29+9/lZAQIwAAmIEEBDzyjW9ptFnBq1nYLX+jN6jr2b1+s9u/273ilrHbwUExAggIEYAAeueAe1+5vD08a5G/Z81H1ZAQIwAAmIEELDuGVDvPYBWrf8ta33e7HsQ9NVL/bOuvrdkBQTECCAgRgABMWX2Hvzq97Ok3/9SM/t9RNrP1n+1M6z3YuO3AgJiBBAQI4AAAAAAADiu8gedLMr0pVXLIwAAAABJRU5ErkJggg=="
    ],
    "Enabled": [
        224,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAOAAAAAgCAYAAAALxXRVAAAA8klEQVR4nO3a0Q2CMBQFUGpcwB3cf6Lu4Aj4T2JMA/S2cM63po/CTXn6Sv2s69LR+1VKz/VG92//0/vV+nyk653tfj5Orwj4SQAhSAAh6PnvA3d/p7+77f3v/ZvB1TkBIUgAIUgAYeQe8Gxn9xStPezR9eztoffWM1sPX8P737vHdQJCkABCkABCUEn3YEfPQqZnK1vXn+36R6+3Trb/TkAIEkAIEkAIMgu6YdZxLPXis6dOQAgSQAgSQLjzLGha7/+BuPYsaysnIAQJIAQJIFx5FnT0WbzW7+/Ve/3ReljXX8yCwii8gkKQAAIAAAAs5/sCvSaEB0pf6bgAAAAASUVORK5CYII="
    ],
    "Disabled": [
        256,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAQAAAAAgCAYAAAD9qabkAAABKElEQVR4nO3dwXHDIBQFQCnjBtJD+q9IPbgE55CbDmEYhAS83ZsvBhnNGz4geT/en892oZ/vfd86KvW3d/urGf33rL0/n+7vbOP51b1HwLAEAAQTABDs1VpTnWuO8+era7L0Gi/NebyvXrNKZwYAwQQABBMAEKy4BtBao7WuCdy9D/z0uYin27+6P7Ot2RyLjX+JGQAEEwAQTABAsOY1gNn3gUc7C391zd66BtNaw/Y+FzLa+B+V19+7/RIzAAgmACCYAIBgw68B9FZ7jqH1+0ucdR/LsfizB2YAEEwAQDABAMFeq+2jz7YP//Q+MP+b7f6tZQYAwQQABBMAEGx/+vnnu2vYu98xN1oNX/uOx97t9W7/zPXv/hcA+KMEgGACAAAAAAC2tf0CcXqvZaRnxwwAAAAASUVORK5CYII="
    ],
    "All": [
        96,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAGAAAAAgCAYAAADtwH1UAAAApUlEQVR4nO3ZwQmAMAxG4UZcwB3cf6Lu4Ah676WEap/i+25CIcJPEqxROupxniVh3yIy5/9ef0m/kW5lADADgEV25rUzLnt+VJ1c7+n6dgDMAGAGAFtHZ1pvJ7TPT8/or7EDYAYAMwCYAcAMAGYAMAOArXffhyvHDoAZAMwA3r4Dsnc37owcOwBmADADePsOmK0OfneM/t+YXd8OgBkAzAAkSSqMC8tqP5poaO2WAAAAAElFTkSuQmCC"
    ],
    "Installed": [
        288,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAASAAAAAgCAYAAACy9KU0AAABKElEQVR4nO3dy43DIBQFUDuaBqaH9F+Re0gJnr2lSYQMXALn7LKI8QddwRPG+3ZxvM5za+j5u+8tjz+7T89ntvtb2h9rX3+6/dn756P5GQH8QwABMQIIiPkpncOuVoMg69qfWtcoR2t/dkZAQIwAAmIEEDBODai30dYd1T6f3u3frdGlr391x5f3v1JGQECMAAJiBBCwbg2o9Rz2+rt0XUfvGkZ6Hdbd/5fe/9UdlZ9nuv+X1pCMgIAYAQTECCAgZvgaUGuf5sR310V8W83Du05jOSZ/98wICIgRQECMAAJilq8Brb4OJr0OhPdG6y+1GQEBMQIIiBFAQMye3p+ndw2i9x6/vb9TVbuGVVvv/YhWb/85WA3Pd8GAYZiCATECCAAAAACArZU/dKWvZd88HfcAAAAASUVORK5CYII="
    ],
    "Browse": [
        192,
        32,
        "iVBORw0KGgoAAAANSUhEUgAAAMAAAAAgCAYAAABEmHeFAAAA7ElEQVR4nO3byw3DIBAFQBO5gfTg/itKDynBueeCECCw3szd+CM9sWugfL73fUx0vUuZOT70eHVdDQ8nAEQTAKKVWg/QWsOPHg9mMgMQTQCIJgBEO4/NtPYQresYtR5k9LpI7/1q79v6PXZ7/9X3NwMQTQCIJgBEO2fXZKP/+9dq4N7xRtewo593tM/idZvV398MQDQBIJoAEK3aA+xWA+9WQz/dVVlHWN0Dzj6vYgYgmgAQTQCItt1eINa6BtfsvT3g7J7PDEA0ASCaABCteia419POFO++H373/f//nAeAjSmBiCYAAAAAHCl+Xj+IB5T/lokAAAAASUVORK5CYII="
    ]
};

export function PixelLabel({ text, scale = 0.45 }: { text: string; scale?: number; }) {
    const pieces = /^\d+$/.test(text) ? [...text] : [text];
    return <View accessible accessibilityLabel={text} style={{ flexDirection: "row", alignItems: "center" }}>
        {pieces.map((piece, index) => {
            const glyph = pixelWords[piece];
            return glyph ? <Image key={index} source={{ uri: "data:image/png;base64," + glyph[2] }}
                style={{ width: glyph[0] * scale, height: glyph[1] * scale }} resizeMode="contain" />
                : <Text key={index} style={{ color: "#DCEFFF" }}>{piece}</Text>;
        })}
    </View>;
}

export function CatalogFilters<T extends string>({ options, selected, onChange }: {
    options: readonly T[];
    selected: T;
    onChange: (option: T) => void;
}) {
    return <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {options.map((option, index) => <View key={option} style={{ flexBasis: index === 0 ? "100%" : 0, flexGrow: 1 }}>
            <Pressable accessibilityRole="button" accessibilityLabel={option} accessibilityState={{ selected: selected === option }}
                onPress={() => onChange(option)} style={{ minHeight: 42, alignItems: "center", justifyContent: "center",
                    borderRadius: 10, borderWidth: 1, borderColor: selected === option ? "#A9DBFF" : "transparent",
                    backgroundColor: ["#173B60", "#18483F", "#45334E"][index % 3] }}>
                <PixelLabel text={option} />
            </Pressable>
        </View>)}
    </View>;
}

export default function AddonsHero({ title, color = "#12253A", halo = "#1C3B56", compact = false }: {
    title: string;
    color?: string;
    halo?: string;
    compact?: boolean;
}) {
    const entrance = React.useRef(new Animated.Value(1)).current;
    React.useEffect(() => {
        let active = true;
        const animation = Animated.timing(entrance, { toValue: 1, duration: 240, useNativeDriver: true });
        void AccessibilityInfo.isReduceMotionEnabled?.().then(reduced => {
            if (!active || reduced) return;
            entrance.setValue(0);
            animation.start();
        }).catch(() => {});
        return () => { active = false; animation.stop(); };
    }, [entrance]);
    return <Animated.View style={{ opacity: entrance, overflow: "hidden", backgroundColor: color, borderRadius: 22, padding: 16, minHeight: compact ? 68 : 112,
                flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
                <View pointerEvents="none" style={{ position: "absolute", right: -30, top: -76,
                    width: 220, height: 220, borderRadius: 110, backgroundColor: halo }} />
                <View accessible accessibilityLabel={title} accessibilityRole="header"
                    style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
                    {title.split(" ").map((word, index) => {
                        const pixel = pixelWords[word];
                        const scale = compact ? 0.65 : 0.8;
                        return pixel ? <Image key={index} source={{ uri: "data:image/png;base64," + pixel[2] }}
                            resizeMode="contain" style={{ width: pixel[0] * scale, height: pixel[1] * scale, maxWidth: "100%" }} />
                            : <Text key={index} style={{ color: "#DCEFFF", fontSize: 26, fontWeight: "700" }}>{word}</Text>;
                    })}
                </View>
                <Image accessibilityLabel={title === "CloudCord" ? "CloudCord logo" : "Nim, the CloudCord fox"} source={{ uri: title === "CloudCord" ? cloudcordLogo : nim }}
                    style={{
                        width: compact ? 70 : title === "CloudCord" ? 140 : 126,
                        height: compact ? 46 : title === "CloudCord" ? 112 : 106,
                    }} resizeMode="contain" />
            </Animated.View>;
}
