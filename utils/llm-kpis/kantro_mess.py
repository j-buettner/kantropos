# command line tool to measure perfomance ollama requests via API for a number of different models using an number of questions which are either
# a) plain text with standard prompt like “Why is the sky blue” for comparison of performance
#    with available benchmarks
# b) real examples from kantropos (thus including context and previous conversations, using RAW mode of API)
#
# usage: python kantro_mess.py -o statistic_output.csv <directory with prompts in .txt files>
#
# for DEBUG Output set environment variable DEBUG to true or uncomment line below


import csv
import os
import sys

import requests

# for removal of debug output set to false
DEBUG_MODE = os.getenv("DEBUG", "False").lower() == "true"
DEBUG_MODE = False


# helper to output debug messages
def debug_print(message):
    """
    Prints debug messages if DEBUG_MODE is enabled.
    """
    if DEBUG_MODE:
        print(message)


def get_text_files(directory):
    """
    Retrieves a list of all text files in the specified directory.

    Args:
        directory (str): Path to the directory to search for text files.

    Returns:
        list: List of text file paths.
    """
    return [
        os.path.join(directory, f) for f in os.listdir(directory) if f.endswith(".txt")
    ]


def read_file_content(file_path):
    """
    Reads the content of a text file.

    Args:
        file_path (str): Path to the text file.

    Returns:
        str: Content of the text file.
    """
    with open(file_path, "r", encoding="windows-1252") as file:
        return file.read().strip()  # Strip removes leading and trailing whitespace


def files_to_array(directory):
    """
    Reads all text files in a directory and stores their filenames and contents
    in a 2D array.

    Args:
        directory (str): Path to the directory to process.

    Returns:
        list: 2D array where each entry contains the filename and file content.
    """
    text_files = get_text_files(directory)
    result = []
    for file_path in text_files:
        filename = os.path.basename(file_path)
        content = read_file_content(file_path)
        result.append([filename, content])
    return result


def request_llm_response(
    question,
    model="your-default-model",
    api_key=None,
    url="http://localhost:11434/api/generate",
):
    """
    Sends a question to the Ollama API and retrieves the response from the LLM.

    Args:
        question (str): The question to ask the LLM.
        model (str): The model to use for the LLM. Defaults to 'your-default-model'.
        api_key (str): Optional API key for authentication if required.
        url (str): Full URL to the Ollama API endpoint.

    Returns:
        str: The response from the LLM.

    Raises:
        ValueError: If the API returns an error or invalid response.
    """
    # by default wir are not in raw mode and thus make use of the template in teh model_file
    raw_mode = False

    # Headers and payload
    headers = {
        "Content-Type": "application/json",
    }
    if api_key:
        headers["Authorization"] = f"Bearer {api_key}"

    # check if the first 3 chars in question are "RAW"
    if question[:3] == "RAW":
        # remove RAW from question
        question = question[3:]
        # and switch to raw mode thus bypassing the template in teh model file
        # this requres the question to correctly writen (e.g. by capturing it from ollama logs
        raw_mode = True
        debug_print("file is in RAW mode")

    payload = {"model": model, "prompt": question, "stream": False, "raw": raw_mode}

    try:
        # Make the API request
        r = requests.post(url, json=payload, headers=headers)
        # print(r.status_code)
        # print(r.content)
        # Check for HTTP errors
        r.raise_for_status()

        # Parse and return the response
        result = r.json()

        return result

    except requests.exceptions.RequestException as e:
        raise ValueError(f"An error occurred while communicating with the API: {e}")


def nanosec_to_sec(nanosec):
    return nanosec / 1_000_000_000


def get_stats(llm_resp):
    prompt_ts = (
        llm_resp["prompt_eval_count"] / nanosec_to_sec(llm_resp["prompt_eval_duration"])
        if llm_resp["prompt_eval_duration"] > 0
        else 0
    )
    response_ts = (
        llm_resp["eval_count"] / nanosec_to_sec(llm_resp["eval_duration"])
        if llm_resp["eval_duration"] > 0
        else 0
    )
    total_ts = (
        (llm_resp["prompt_eval_count"] + llm_resp["eval_count"])
        / nanosec_to_sec(llm_resp["total_duration"])
        if llm_resp["total_duration"] > 0
        else 0
    )
    total_duration = nanosec_to_sec(llm_resp["total_duration"])
    return {
        "Prompt Eval (t/s)": f"{prompt_ts:.2f}",
        "Response Eval (t/s)": f"{response_ts:.2f}",
        "Total Eval (t/s)": f"{total_ts:.2f}",
        "Eval Count": llm_resp["eval_count"],
        "Total Duration (s)": f"{total_duration:2f}",
    }


def run_queries(count, query_data):
    # parameter for ollama queries
    # question = "What is the capital of France?"

    result = []
    # iterate of all queries
    for entry in query_data:
        print(f"\nProcessing file {entry[0]}:")
        for x in range(count):
            try:
                print(f" {x+1}:", end=" ")
                debug_print(f"Question \n {entry[1]}")
                response = request_llm_response(entry[1], model=model_name, url=api_url)
                # print(f"Response from LLM for file {response['response']}")
                debug_print(f"Response from LLM for file {entry[0]}: \n {response}")
                stats = get_stats(response)
                stats["file"] = entry[0]
                stats["type"] = "SINGLE"
                result.append(stats)
                print(stats)
            except ValueError as e:
                print(f"Error: {e}")

    return result


def compute_average(file_data, stats):
    result = []
    gt_prompt_ts = 0  # for getting grand total over all files
    gt_response_ts = 0
    gt_total_ts = 0
    gt_eval_count = 0
    gt_total_duration = 0

    for entry in file_data:
        avg_prompt_ts = 0  # for getting average over one files
        avg_response_ts = 0
        avg_total_ts = 0
        avg_eval_count = 0
        avg_total_duration = 0
        count = 0
        file = entry[0]
        for mess in stats:
            # print(mess)
            # print(mess["Prompt Eval (t/s)"])
            if mess["file"] == file:
                count = count + 1
                avg_prompt_ts = avg_prompt_ts + float(mess["Prompt Eval (t/s)"])
                avg_response_ts = avg_response_ts + float(mess["Response Eval (t/s)"])
                avg_total_ts = avg_total_ts + float(mess["Total Eval (t/s)"])
                avg_eval_count = avg_eval_count + float(mess["Eval Count"])
                avg_total_duration = avg_total_duration + float(
                    mess["Total Duration (s)"]
                )

        avg_prompt_ts = avg_prompt_ts / count
        avg_response_ts = avg_response_ts / count
        avg_total_ts = avg_total_ts / count
        avg_eval_count = avg_eval_count / count
        avg_total_duration = avg_total_duration / count

        result.append(
            {
                "Prompt Eval (t/s)": f"{avg_prompt_ts:.2f}",
                "Response Eval (t/s)": f"{avg_response_ts:.2f}",
                "Total Eval (t/s)": f"{avg_total_ts:.2f}",
                "Eval Count": f"{avg_eval_count:.2f}",
                "Total Duration (s)": f"{avg_total_duration:2f}",
                "type": "AVG",
                "file": f"{file}",
            }
        )
        # add up av of different field
        gt_prompt_ts = gt_prompt_ts + avg_prompt_ts
        gt_response_ts = gt_response_ts + avg_response_ts
        gt_total_ts = gt_total_ts + avg_total_ts
        gt_eval_count = gt_eval_count + avg_eval_count
        gt_total_duration = gt_total_duration + avg_total_duration

    #  divide by number of files to get overall avg
    count = len(file_data)
    gt_prompt_ts = gt_prompt_ts / count
    gt_response_ts = gt_response_ts / count
    gt_total_ts = gt_total_ts / count
    gt_eval_count = gt_eval_count / count
    gt_total_duration = gt_total_duration / count

    result.append(
        {
            "Prompt Eval (t/s)": f"{gt_prompt_ts:.2f}",
            "Response Eval (t/s)": f"{gt_response_ts:.2f}",
            "Total Eval (t/s)": f"{gt_total_ts:.2f}",
            "Eval Count": f"{gt_eval_count:.2f}",
            "Total Duration (s)": f"{gt_total_duration:2f}",
            "type": "AVG",
            "file": "ALL",
        }
    )

    return result


def write_dicts_to_csv(data, output_file):
    """
    Writes an array of dictionaries to a CSV file.

    Args:
        data (list of dict): List of dictionaries to be written to CSV.
                             All dictionaries should have the same keys.
        output_file (str): The file path for the output CSV.

    Returns:
        None
    """
    if not data:
        raise ValueError("The data list is empty.")

    # Extract field names (keys) from the first dictionary
    fieldnames = data[0].keys()

    # Write data to CSV
    with open(output_file, "w", newline="", encoding="utf-8") as csvfile:
        writer = csv.DictWriter(csvfile, fieldnames=fieldnames)

        # Write header
        writer.writeheader()

        # Write rows
        writer.writerows(data)

    print(f" CSV file written successfully to {output_file}")


if __name__ == "__main__":
    # Specify default directory containing text files
    directory = "./prompts"
    # default Output file
    output_file = "output.csv"
    flag_csv = False
    # set model for run_queries
    # model_name = "llama3.2:3b"  # Replace with the desired model name
    model_name = "geacop:latest"  # Replace with the desired model name
    # set ollama server url for run_queries
    api_url = "http://172.20.106.80:11434/api/generate"  # Adjust URL if necessary

    # number of runs per query
    N = 5

    # Check if the directory argument is provided
    if len(sys.argv) < 2:
        print(
            "Usage: python kantro_mess.py -o output.csv <directory_path for prompts> "
        )
        sys.exit(1)

    # Read options and directory from command line arguments
    directory = sys.argv[1]
    # do we have an output option
    if directory == "-o":
        directory = sys.argv[2]  # then directory is next arg
        flag_csv = True
        # do we have an output file name
        if len(sys.argv) > 2:
            output_file = sys.argv[2]  # then outputfile name ist 2nd arg
            directory = sys.argv[3]  # and  directory is last arg

    # Verify the directory exists
    if not os.path.isdir(directory):
        print(f"Error: The specified path '{directory}' is not a valid directory.")
        sys.exit(1)

    # Generate the 2D array
    file_data = files_to_array(directory)

    print(f"Processing {len(file_data)} files from directory:{directory}", end=" ")
    print(f" running each query {N} times")
    print(f" using model: {model_name} on Server: {api_url}")
    if flag_csv:
        print(f" write CSV output to '{output_file}'")

    # Print the result
    # for entry in file_data:
    #    print(f"Filename: {entry[0]}")
    #    print(f"Content: {entry[1]}\n")

    # process requests to ollama
    file_stats = run_queries(N, file_data)
    print("all runs completed")
    debug_print(file_stats)

    total_stats = compute_average(file_data, file_stats)

    for entry in total_stats:
        print(entry)

    # Write to CSV
    if flag_csv:
        try:
            write_dicts_to_csv(file_stats + total_stats, output_file)
        except ValueError as e:
            print(f"Error: {e}")
