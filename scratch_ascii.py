from PIL import Image

def image_to_ascii(image_path, new_height=6):
    try:
        image = Image.open(image_path).convert('L')
    except Exception as e:
        print(f"Error opening image: {e}")
        return

    width, height = image.size
    aspect_ratio = width / height
    new_width = int(aspect_ratio * new_height * 2.2) # Use 2.2 for terminal aspect ratio
    image = image.resize((new_width, new_height))
    
    # Clean simple ASCII
    chars = ['@', '#', '*', '+', ':', '.', ' ']
    
    pixels = list(image.getdata())
    min_p, max_p = min(pixels), max(pixels)
    if min_p == max_p:
        max_p = min_p + 1
        
    ascii_str = ""
    for pixel in pixels:
        val = int(((pixel - min_p) / (max_p - min_p)) * (len(chars)-1))
        ascii_str += chars[val]
    
    lines = []
    for i in range(0, len(ascii_str), new_width):
        lines.append(ascii_str[i:i+new_width])
        
    print(repr(lines))

image_to_ascii("C:\\Users\\Mehereswar\\Downloads\\images.png", 6)
