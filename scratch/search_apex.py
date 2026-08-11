import zipfile
import xml.etree.ElementTree as ET
import os

def read_docx(file_path):
    try:
        with zipfile.ZipFile(file_path) as docx:
            xml_content = docx.read('word/document.xml')
            tree = ET.XML(xml_content)
            namespace = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
            text = []
            for paragraph in tree.iterfind('.//w:p', namespace):
                texts = [node.text for node in paragraph.iterfind('.//w:t', namespace) if node.text]
                if texts:
                    text.append(''.join(texts))
            return '\n'.join(text)
    except Exception as e:
        return str(e)

doc_path = r'c:\Users\LENOVO\OneDrive\Desktop\project\Hexoria\Hexoria_Academy_Documentation.docx'
content = read_docx(doc_path)
if 'apex' in content.lower():
    print("Found 'apex' in documentation!")
    # Print lines containing apex
    for line in content.split('\n'):
        if 'apex' in line.lower():
            print(line)
else:
    print("'apex' not found in documentation.")
